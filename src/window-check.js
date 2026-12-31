'use strict';

const path = require('node:path').win32;
const { execFile } = require('node:child_process');
const { helper } = require('./desktop-api');

const PROCESS_NAMES = Object.freeze({
  chrome: ['chrome'], edge: ['msedge'], notepad: ['notepad'], explorer: ['explorer'],
  calculator: ['CalculatorApp', 'Calculator', 'calc'], douyin: ['Douyin'], wechat: ['Weixin', 'WeChat'],
  qq: ['QQ'], vscode: ['Code'], steam: ['steam'], spotify: ['Spotify'], blender: ['blender'],
  word: ['WINWORD'], excel: ['EXCEL'], powerpoint: ['POWERPNT'], wps: ['wps'],
  terminal: ['WindowsTerminal'], task_manager: ['Taskmgr']
});

// Use only the approved executable or a built-in process family. A launcher or
// window title containing the requested name is not evidence of a visible app.
function identify({ app, executable, appId }) {
  if (typeof appId === 'string' && /^[A-Za-z0-9._-]+![A-Za-z0-9._-]+$/.test(appId) && appId.length <= 130) {
    return { names: [], appId };
  }
  if (executable && path.isAbsolute(executable) && /\.exe$/i.test(executable)) {
    const name = path.parse(executable).name;
    if (!name || /[*?\[\]\x60]/.test(name) ||
        /^(?:cmd|powershell|pwsh|rundll32|wscript|cscript|mshta|update|launcher|explorer)$/i.test(name)) return null;
    return { path: path.normalize(executable), names: [name] };
  }
  return Object.hasOwn(PROCESS_NAMES, app) ? { names: PROCESS_NAMES[app] } : null;
}

// The helper accepts a fixed operation. Target data never becomes part of a command.
function probeWindow(target, { run = execFile, observeOnly = false } = {}) {
  return new Promise(resolve => {
    try {
      const spec = { ...target, observeOnly, activate: !observeOnly && !target.appId && !target.names.includes('explorer') };
      run(helper, ['window'], {
        timeout: 6500, maxBuffer: 4096,
        env: { ...process.env, WHALE_WINDOW_TARGET: JSON.stringify(spec) }
      }, (error, stdout) => {
        const status = String(stdout || '').trim();
        resolve(!error && ['foreground','background','minimized','process_only','not_found'].includes(status) ? status : 'unavailable');
      });
    } catch { resolve('unavailable'); }
  });
}

async function verifyApp({ app, executable, appId, label }, probe = probeWindow) {
  const target = identify({ app, executable, appId });
  let status = 'unavailable';
  if (target) {
    try { status = await probe(target); } catch { /* report an unverified launch */ }
  }
  if (status === 'foreground') return { ok: true, verified: true, status, message: label + '已在前台。' };
  const messages = {
    minimized: '还在最小化，没能切到前台。',
    background: '还在后台，没能切到前台。',
    process_only: '在运行，没找到窗口，可以看看系统托盘。',
    not_found: '的窗口没出现，请检查应用能否正常启动。',
    unavailable: '的启动指令已发出，没能确认窗口。'
  };
  if (!Object.hasOwn(messages, status)) status = 'unavailable';
  return { ok: false, verified: false, status, error: label + messages[status] };
}

module.exports = { verifyApp, identify, probeWindow };
