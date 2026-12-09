'use strict';

/**
 * L1 computer-control actions for Windows.
 *
 * This module is intentionally dependency-injected: production passes Electron's
 * `spawn`/`shell`/`desktopCapturer`/`app`/`fs`/`path`/`nativeImage`, while tests pass
 * fakes so that no real OS action is ever performed by the test suite.
 *
 * Security rules:
 * - Only the seven actions in ACTION_DEFS are accepted.
 * - User text is never interpolated into a command line or PowerShell script.
 * - App launching is a fixed lookup table, not a shell command built from input.
 * - All PowerShell bodies are module-level constants.
 */

const MAX_URL_LENGTH = 2048;
const MAX_CAPTURE_SIDE = 8192;
const RUN_TIMEOUT_MS = 10000;

const ACTION_DEFS = Object.freeze({
  open_app: Object.freeze({
    confirm: false,
    fields: Object.freeze(['app'])
  }),
  open_url: Object.freeze({
    confirm: true,
    fields: Object.freeze(['url']),
    maxUrlLength: MAX_URL_LENGTH
  }),
  volume: Object.freeze({
    confirm: false,
    fields: Object.freeze(['direction'])
  }),
  media: Object.freeze({
    confirm: false,
    fields: Object.freeze(['command'])
  }),
  lock: Object.freeze({
    confirm: true,
    fields: Object.freeze([])
  }),
  minimize_all: Object.freeze({
    confirm: false,
    fields: Object.freeze([])
  }),
  screenshot: Object.freeze({
    confirm: true,
    fields: Object.freeze([])
  })
});

/**
 * Fixed launcher table. The target is a constant and is never built from user text.
 * `cmd.exe /d /c start "" <target>` uses the Windows App Paths / PATH lookup.
 */
const APP_LAUNCHERS = Object.freeze({
  chrome: Object.freeze({
    label: 'Chrome',
    command: 'cmd.exe',
    args: Object.freeze(['/d', '/c', 'start', '', 'chrome'])
  }),
  edge: Object.freeze({
    label: 'Edge',
    command: 'cmd.exe',
    args: Object.freeze(['/d', '/c', 'start', '', 'msedge'])
  }),
  notepad: Object.freeze({
    label: '记事本',
    command: 'cmd.exe',
    args: Object.freeze(['/d', '/c', 'start', '', 'notepad.exe'])
  }),
  explorer: Object.freeze({
    label: '文件资源管理器',
    command: 'cmd.exe',
    args: Object.freeze(['/d', '/c', 'start', '', 'explorer.exe'])
  }),
  calculator: Object.freeze({
    label: '计算器',
    command: 'cmd.exe',
    args: Object.freeze(['/d', '/c', 'start', '', 'calc.exe'])
  }),
  douyin: Object.freeze({
    label: '抖音',
    command: 'cmd.exe',
    args: Object.freeze(['/d', '/c', 'start', '', 'douyin.exe']),
    paths: Object.freeze([
      Object.freeze([process.env.ProgramFiles || 'C:\\Program Files', 'Douyin', 'Douyin.exe']),
      Object.freeze([process.env['ProgramFiles(x86)'] || 'C:\\Program Files (x86)', 'Douyin', 'Douyin.exe']),
      Object.freeze([process.env.LOCALAPPDATA || '', 'Programs', 'Douyin', 'Douyin.exe'])
    ])
  }),
  wechat: Object.freeze({
    label: '微信',
    command: 'cmd.exe',
    args: Object.freeze(['/d', '/c', 'start', '', 'WeChat.exe']),
    paths: Object.freeze([
      Object.freeze([process.env.ProgramFiles || 'C:\\Program Files', 'Tencent', 'Weixin', 'Weixin.exe']),
      Object.freeze([process.env.ProgramFiles || 'C:\\Program Files', 'Tencent', 'WeChat', 'WeChat.exe']),
      Object.freeze([process.env['ProgramFiles(x86)'] || 'C:\\Program Files (x86)', 'Tencent', 'Weixin', 'Weixin.exe']),
      Object.freeze([process.env['ProgramFiles(x86)'] || 'C:\\Program Files (x86)', 'Tencent', 'WeChat', 'WeChat.exe'])
    ])
  }),
  qq: Object.freeze({
    label: 'QQ',
    command: 'cmd.exe',
    args: Object.freeze(['/d', '/c', 'start', '', 'QQ.exe']),
    paths: Object.freeze([
      Object.freeze([process.env.ProgramFiles || 'C:\\Program Files', 'Tencent', 'QQNT', 'QQ.exe']),
      Object.freeze([process.env.ProgramFiles || 'C:\\Program Files', 'Tencent', 'QQ', 'Bin', 'QQ.exe']),
      Object.freeze([process.env['ProgramFiles(x86)'] || 'C:\\Program Files (x86)', 'Tencent', 'QQ', 'Bin', 'QQ.exe'])
    ])
  }),
  vscode: Object.freeze({
    label: 'VS Code',
    command: 'cmd.exe',
    args: Object.freeze(['/d', '/c', 'start', '', 'code']),
    paths: Object.freeze([
      Object.freeze([process.env.LOCALAPPDATA || '', 'Programs', 'Microsoft VS Code', 'Code.exe']),
      Object.freeze([process.env.ProgramFiles || 'C:\\Program Files', 'Microsoft VS Code', 'Code.exe'])
    ])
  }),
  steam: Object.freeze({
    label: 'Steam',
    command: 'cmd.exe',
    args: Object.freeze(['/d', '/c', 'start', '', 'steam.exe']),
    paths: Object.freeze([
      Object.freeze([process.env['ProgramFiles(x86)'] || 'C:\\Program Files (x86)', 'Steam', 'steam.exe']),
      Object.freeze([process.env.ProgramFiles || 'C:\\Program Files', 'Steam', 'steam.exe'])
    ])
  }),
  spotify: Object.freeze({
    label: 'Spotify',
    command: 'cmd.exe',
    args: Object.freeze(['/d', '/c', 'start', '', 'Spotify.exe']),
    paths: Object.freeze([
      Object.freeze([process.env.APPDATA || '', 'Spotify', 'Spotify.exe'])
    ])
  }),
  blender: Object.freeze({
    label: 'Blender',
    command: 'cmd.exe',
    args: Object.freeze(['/d', '/c', 'start', '', 'blender.exe'])
  }),
  word: Object.freeze({
    label: 'Word',
    command: 'cmd.exe',
    args: Object.freeze(['/d', '/c', 'start', '', 'winword.exe'])
  }),
  excel: Object.freeze({
    label: 'Excel',
    command: 'cmd.exe',
    args: Object.freeze(['/d', '/c', 'start', '', 'excel.exe'])
  }),
  powerpoint: Object.freeze({
    label: 'PowerPoint',
    command: 'cmd.exe',
    args: Object.freeze(['/d', '/c', 'start', '', 'powerpnt.exe'])
  }),
  wps: Object.freeze({
    label: 'WPS',
    command: 'cmd.exe',
    args: Object.freeze(['/d', '/c', 'start', '', 'wps.exe'])
  }),
  terminal: Object.freeze({
    label: '终端',
    command: 'cmd.exe',
    args: Object.freeze(['/d', '/c', 'start', '', 'wt.exe'])
  }),
  task_manager: Object.freeze({
    label: '任务管理器',
    command: 'cmd.exe',
    args: Object.freeze(['/d', '/c', 'start', '', 'taskmgr.exe'])
  })
});

const VOLUME_DIRECTIONS = Object.freeze(['up', 'down', 'mute']);
const MEDIA_COMMANDS = Object.freeze(['play_pause', 'next', 'prev']);

/**
 * Build a constant PowerShell P/Invoke script for one virtual-key code.
 * The only interpolation is an internal literal passed below; user input never
 * reaches this function.
 */
function buildKeyScript(vkHex) {
  return [
    "$ErrorActionPreference = 'Stop'",
    'Add-Type -TypeDefinition @"',
    'using System;',
    'using System.Runtime.InteropServices;',
    'public static class WinKey {',
    '  [DllImport("user32.dll")]',
    '  public static extern void keybd_event(byte bVk, byte bScan, uint dwFlags, UIntPtr dwExtraInfo);',
    '}',
    '"@',
    `[WinKey]::keybd_event(${vkHex}, 0, 0, [UIntPtr]::Zero)`,
    `[WinKey]::keybd_event(${vkHex}, 0, 2, [UIntPtr]::Zero)`
  ].join('\r\n');
}

// VK_VOLUME_UP / VK_VOLUME_DOWN / VK_VOLUME_MUTE
const VOLUME_SCRIPTS = Object.freeze({
  up: buildKeyScript('0xAF'),
  down: buildKeyScript('0xAE'),
  mute: buildKeyScript('0xAD')
});

// VK_MEDIA_PLAY_PAUSE / VK_MEDIA_NEXT_TRACK / VK_MEDIA_PREV_TRACK
const MEDIA_SCRIPTS = Object.freeze({
  play_pause: buildKeyScript('0xB3'),
  next: buildKeyScript('0xB0'),
  prev: buildKeyScript('0xB1')
});

const MINIMIZE_ALL_SCRIPT = [
  "$ErrorActionPreference = 'Stop'",
  '$shell = New-Object -ComObject Shell.Application',
  '$shell.MinimizeAll()'
].join('\r\n');

const POWERSHELL_EXE = 'powershell.exe';
const POWERSHELL_ARGS = Object.freeze([
  '-NoLogo',
  '-NoProfile',
  '-NonInteractive',
  '-WindowStyle',
  'Hidden',
  '-Command'
]);

const LOCK_EXE = 'rundll32.exe';
const LOCK_ARGS = Object.freeze(['user32.dll,LockWorkStation']);

const MESSAGES = Object.freeze({
  volume: Object.freeze({
    up: '音量已调大',
    down: '音量已调小',
    mute: '已静音'
  }),
  media: Object.freeze({
    play_pause: '已切换播放/暂停',
    next: '已切换到下一首',
    prev: '已切换到上一首'
  }),
  lock: '已锁定电脑',
  minimize_all: '已最小化所有窗口',
  screenshot: '截图已保存'
});

const ERRORS = Object.freeze({
  invalidAction: '无效的动作',
  unsupportedType: '不支持的动作类型',
  invalidArgs: '参数必须是对象',
  unknownField: '包含不允许的参数',
  unsupportedApp: '不支持的应用',
  missingApp: '缺少应用名称',
  missingUrl: '缺少链接',
  invalidUrl: '链接格式无效',
  urlScheme: '只支持 http/https 链接',
  urlCredentials: '链接不能包含账号或密码',
  urlTooLong: '链接过长',
  urlWhitespace: '链接包含非法空白字符',
  unsupportedDirection: '不支持的音量方向',
  unsupportedMedia: '不支持的媒体命令',
  spawnMissing: '运行环境缺少进程启动能力',
  shellMissing: '运行环境缺少打开链接能力',
  captureMissing: '运行环境缺少截图能力',
  appMissing: '运行环境缺少应用路径能力',
  fsMissing: '运行环境缺少文件写入能力',
  pathMissing: '运行环境缺少路径能力',
  openAppFailed: '无法打开应用',
  openUrlFailed: '无法打开链接',
  volumeFailed: '音量调节失败',
  mediaFailed: '媒体控制失败',
  lockFailed: '锁屏失败',
  minimizeFailed: '最小化窗口失败',
  captureFailed: '无法获取屏幕画面',
  saveFailed: '截图保存失败',
  genericFailed: '操作失败'
});

function fail(error) {
  return { ok: false, error };
}

function hasOwn(object, key) {
  return Object.prototype.hasOwnProperty.call(object, key);
}

function isPlainObject(value) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return false;
  try {
    const proto = Object.getPrototypeOf(value);
    return proto === Object.prototype || proto === null;
  } catch {
    return false;
  }
}

function checkArgsShape(rawArgs, def) {
  if (!isPlainObject(rawArgs)) return ERRORS.invalidArgs;
  for (const key of Object.keys(rawArgs)) {
    if (!def.fields.includes(key)) return ERRORS.unknownField;
  }
  return null;
}

function validateUrl(rawUrl) {
  if (typeof rawUrl !== 'string') return { ok: false, error: ERRORS.invalidUrl };

  const candidate = rawUrl.trim();
  if (!candidate) return { ok: false, error: ERRORS.missingUrl };
  if (candidate.length > MAX_URL_LENGTH) return { ok: false, error: ERRORS.urlTooLong };
  // Reject embedded whitespace/control characters so URL parsers cannot disagree
  // about the resulting destination.
  if (/[\s\u0000-\u001f\u007f]/u.test(candidate)) {
    return { ok: false, error: ERRORS.urlWhitespace };
  }

  let parsed;
  try {
    parsed = new URL(candidate);
  } catch {
    return { ok: false, error: ERRORS.invalidUrl };
  }

  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    return { ok: false, error: ERRORS.urlScheme };
  }
  if (parsed.username || parsed.password) {
    return { ok: false, error: ERRORS.urlCredentials };
  }
  if (!parsed.hostname) return { ok: false, error: ERRORS.invalidUrl };
  if (parsed.href.length > MAX_URL_LENGTH) return { ok: false, error: ERRORS.urlTooLong };

  return { ok: true, url: parsed.href };
}

function validateActionUnsafe(payload) {
  if (!isPlainObject(payload)) return fail(ERRORS.invalidAction);

  const type = hasOwn(payload, 'type') ? payload.type : undefined;
  if (typeof type !== 'string' || !hasOwn(ACTION_DEFS, type)) {
    return fail(ERRORS.unsupportedType);
  }

  const def = ACTION_DEFS[type];
  const rawArgs = hasOwn(payload, 'args') ? payload.args : {};
  const argsError = checkArgsShape(rawArgs, def);
  if (argsError) return fail(argsError);

  switch (type) {
    case 'open_app': {
      const app = rawArgs.app;
      if (typeof app !== 'string' || !app) return fail(ERRORS.missingApp);
      if (!hasOwn(APP_LAUNCHERS, app)) return fail(ERRORS.unsupportedApp);
      return { ok: true, action: { type, args: { app }, confirm: def.confirm } };
    }
    case 'open_url': {
      const checked = validateUrl(rawArgs.url);
      if (!checked.ok) return fail(checked.error);
      return {
        ok: true,
        action: { type, args: { url: checked.url }, confirm: def.confirm }
      };
    }
    case 'volume': {
      const direction = rawArgs.direction;
      if (typeof direction !== 'string' || !VOLUME_DIRECTIONS.includes(direction)) {
        return fail(ERRORS.unsupportedDirection);
      }
      return {
        ok: true,
        action: { type, args: { direction }, confirm: def.confirm }
      };
    }
    case 'media': {
      const command = rawArgs.command;
      if (typeof command !== 'string' || !MEDIA_COMMANDS.includes(command)) {
        return fail(ERRORS.unsupportedMedia);
      }
      return {
        ok: true,
        action: { type, args: { command }, confirm: def.confirm }
      };
    }
    default:
      return { ok: true, action: { type, args: {}, confirm: def.confirm } };
  }
}

function validateAction(payload) {
  try {
    return validateActionUnsafe(payload);
  } catch {
    return fail(ERRORS.invalidAction);
  }
}

/**
 * Run a child process and resolve with a small, non-throwing result object.
 * It never rejects; spawning failures and non-zero exit codes become { ok: false }.
 */
function runCommand(spawn, command, args, extraOptions) {
  return new Promise((resolve) => {
    let child;
    try {
      child = spawn(command, args, {
        windowsHide: true,
        stdio: 'ignore',
        ...(extraOptions || {})
      });
    } catch {
      resolve({ ok: false, reason: 'spawn-error' });
      return;
    }

    if (!child || typeof child.once !== 'function') {
      resolve({ ok: false, reason: 'spawn-invalid' });
      return;
    }

    let settled = false;
    let timer = null;
    const finish = (result) => {
      if (settled) return;
      settled = true;
      if (timer) clearTimeout(timer);
      resolve(result);
    };

    timer = setTimeout(() => finish({ ok: false, reason: 'timeout' }), RUN_TIMEOUT_MS);
    if (typeof timer.unref === 'function') timer.unref();

    child.once('error', () => finish({ ok: false, reason: 'spawn-error' }));
    child.once('close', (code) => {
      finish({ ok: code === 0, reason: code === 0 ? null : 'exit-code' });
    });
  });
}

function runPowerShell(spawn, script) {
  return runCommand(spawn, POWERSHELL_EXE, POWERSHELL_ARGS.concat(script));
}

function failMissing(deps, key) {
  if (!deps || typeof deps[key] !== 'function') return true;
  return false;
}

function captureSize(primaryDisplay) {
  const fallback = { width: 1920, height: 1080 };
  if (!primaryDisplay || !primaryDisplay.size) return fallback;

  const rawWidth = Number(primaryDisplay.size.width);
  const rawHeight = Number(primaryDisplay.size.height);
  if (!Number.isFinite(rawWidth) || !Number.isFinite(rawHeight) || rawWidth <= 0 || rawHeight <= 0) {
    return fallback;
  }

  const scale = Number(primaryDisplay.scaleFactor);
  const factor = Number.isFinite(scale) && scale > 0 ? scale : 1;
  let width = Math.max(1, Math.round(rawWidth * factor));
  let height = Math.max(1, Math.round(rawHeight * factor));

  // Preserve aspect ratio if a very high scale factor would exceed the cap.
  if (width > MAX_CAPTURE_SIDE || height > MAX_CAPTURE_SIDE) {
    const ratio = Math.min(MAX_CAPTURE_SIDE / width, MAX_CAPTURE_SIDE / height);
    width = Math.max(1, Math.round(width * ratio));
    height = Math.max(1, Math.round(height * ratio));
  }
  return { width, height };
}

function pickScreenSource(sources, primaryDisplay) {
  const list = sources.filter((source) => source && typeof source === 'object');
  if (list.length === 0) return null;

  if (primaryDisplay && primaryDisplay.id !== undefined && primaryDisplay.id !== null) {
    const wanted = String(primaryDisplay.id);
    const match = list.find((source) => String(source.display_id) === wanted);
    if (match) return match;
  }

  // On Windows the primary display normally has display_id "0". This fallback is
  // used when Electron's `screen` module was not injected by the caller.
  const zero = list.find((source) => String(source.display_id) === '0');
  return zero || list[0];
}

function screenshotFileName(date) {
  return `screenshot-${date.toISOString().replace(/[:.]/g, '-')}.png`;
}

function findLauncherPath(launcher, deps) {
  if (!Array.isArray(launcher.paths) || launcher.paths.length === 0) return '';
  if (!deps || typeof deps.fs?.existsSync !== 'function' || typeof deps.path?.join !== 'function') {
    return '';
  }
  for (const parts of launcher.paths) {
    if (!Array.isArray(parts) || parts.some((part) => !part)) continue;
    try {
      const candidate = deps.path.join(...parts);
      if (deps.fs.existsSync(candidate)) return candidate;
    } catch {
      // try the next known location
    }
  }
  return '';
}

function launchDetached(spawn, command, args, extraOptions) {
  return new Promise((resolve) => {
    let child;
    try {
      child = spawn(command, args, {
        windowsHide: true,
        stdio: 'ignore',
        detached: true,
        ...(extraOptions || {})
      });
    } catch {
      resolve({ ok: false, reason: 'spawn-error' });
      return;
    }
    if (!child || typeof child.once !== 'function') {
      resolve({ ok: false, reason: 'spawn-invalid' });
      return;
    }

    let settled = false;
    let timer = null;
    const finish = (result) => {
      if (settled) return;
      settled = true;
      if (timer) clearTimeout(timer);
      resolve(result);
    };

    // GUI apps are allowed to return a non-zero exit code (WeChat returns
    // non-zero when another instance is already running). Success here means
    // the process was actually created, not that it stayed alive.
    timer = setTimeout(() => finish({ ok: true, reason: 'launch-timeout' }), 2500);
    if (typeof timer.unref === 'function') timer.unref();
    child.once('error', () => finish({ ok: false, reason: 'spawn-error' }));
    child.once('spawn', () => finish({ ok: true, reason: null }));
    try {
      if (typeof child.unref === 'function') child.unref();
    } catch {
      // ignore unref errors
    }
  });
}

async function executeAction(action, deps) {
  const checked = validateAction(action);
  if (!checked.ok) return fail(checked.error);

  const safeDeps =
    deps && (typeof deps === 'object' || typeof deps === 'function') ? deps : {};
  const normalized = checked.action;

  try {
    switch (normalized.type) {
      case 'open_app': {
        if (failMissing(safeDeps, 'spawn')) return fail(ERRORS.spawnMissing);
        const launcher = APP_LAUNCHERS[normalized.args.app];
        const exactPath = findLauncherPath(launcher, safeDeps);
        const result = await launchDetached(
          safeDeps.spawn,
          exactPath || launcher.command,
          exactPath ? [] : launcher.args,
          exactPath ? { cwd: safeDeps.path.dirname(exactPath) } : {}
        );
        if (!result.ok) return fail(`${ERRORS.openAppFailed}（${launcher.label}）`);
        return { ok: true, message: `已打开${launcher.label}` };
      }

      case 'open_url': {
        if (!safeDeps.shell || typeof safeDeps.shell.openExternal !== 'function') {
          return fail(ERRORS.shellMissing);
        }
        try {
          await safeDeps.shell.openExternal(normalized.args.url);
        } catch {
          return fail(ERRORS.openUrlFailed);
        }
        return { ok: true, message: '已在浏览器打开链接' };
      }

      case 'volume': {
        if (failMissing(safeDeps, 'spawn')) return fail(ERRORS.spawnMissing);
        const result = await runPowerShell(
          safeDeps.spawn,
          VOLUME_SCRIPTS[normalized.args.direction]
        );
        if (!result.ok) return fail(ERRORS.volumeFailed);
        return { ok: true, message: MESSAGES.volume[normalized.args.direction] };
      }

      case 'media': {
        if (failMissing(safeDeps, 'spawn')) return fail(ERRORS.spawnMissing);
        const result = await runPowerShell(
          safeDeps.spawn,
          MEDIA_SCRIPTS[normalized.args.command]
        );
        if (!result.ok) return fail(ERRORS.mediaFailed);
        return { ok: true, message: MESSAGES.media[normalized.args.command] };
      }

      case 'lock': {
        if (failMissing(safeDeps, 'spawn')) return fail(ERRORS.spawnMissing);
        const result = await runCommand(safeDeps.spawn, LOCK_EXE, LOCK_ARGS);
        if (!result.ok) return fail(ERRORS.lockFailed);
        return { ok: true, message: MESSAGES.lock };
      }

      case 'minimize_all': {
        if (failMissing(safeDeps, 'spawn')) return fail(ERRORS.spawnMissing);
        const result = await runPowerShell(safeDeps.spawn, MINIMIZE_ALL_SCRIPT);
        if (!result.ok) return fail(ERRORS.minimizeFailed);
        return { ok: true, message: MESSAGES.minimize_all };
      }

      case 'screenshot': {
        if (
          !safeDeps.desktopCapturer ||
          typeof safeDeps.desktopCapturer.getSources !== 'function'
        ) {
          return fail(ERRORS.captureMissing);
        }
        if (!safeDeps.app || typeof safeDeps.app.getPath !== 'function') {
          return fail(ERRORS.appMissing);
        }
        if (
          !safeDeps.fs ||
          typeof safeDeps.fs.mkdirSync !== 'function' ||
          typeof safeDeps.fs.writeFileSync !== 'function'
        ) {
          return fail(ERRORS.fsMissing);
        }
        if (!safeDeps.path || typeof safeDeps.path.join !== 'function') {
          return fail(ERRORS.pathMissing);
        }

        let primaryDisplay = null;
        if (safeDeps.screen && typeof safeDeps.screen.getPrimaryDisplay === 'function') {
          try {
            primaryDisplay = safeDeps.screen.getPrimaryDisplay();
          } catch {
            primaryDisplay = null;
          }
        }

        const thumbnailSize = captureSize(primaryDisplay);
        let sources;
        try {
          sources = await safeDeps.desktopCapturer.getSources({
            types: ['screen'],
            thumbnailSize
          });
        } catch {
          return fail(ERRORS.captureFailed);
        }

        if (!Array.isArray(sources)) return fail(ERRORS.captureFailed);
        const source = pickScreenSource(sources, primaryDisplay);
        if (!source) return fail(ERRORS.captureFailed);

        const image = source.thumbnail;
        if (!image || typeof image.toPNG !== 'function') return fail(ERRORS.captureFailed);
        try {
          if (typeof image.isEmpty === 'function' && image.isEmpty()) {
            return fail(ERRORS.captureFailed);
          }
        } catch {
          return fail(ERRORS.captureFailed);
        }

        let buffer;
        try {
          buffer = image.toPNG();
        } catch {
          return fail(ERRORS.captureFailed);
        }
        if (!Buffer.isBuffer(buffer) || buffer.length === 0) {
          return fail(ERRORS.captureFailed);
        }

        let filePath;
        try {
          const userData = safeDeps.app.getPath('userData');
          if (typeof userData !== 'string' || !userData) return fail(ERRORS.saveFailed);
          const directory = safeDeps.path.join(userData, 'screenshots');
          safeDeps.fs.mkdirSync(directory, { recursive: true });
          filePath = safeDeps.path.join(directory, screenshotFileName(new Date()));
          safeDeps.fs.writeFileSync(filePath, buffer, { mode: 0o600 });
        } catch {
          return fail(ERRORS.saveFailed);
        }

        return { ok: true, path: filePath, message: MESSAGES.screenshot };
      }

      default:
        return fail(ERRORS.unsupportedType);
    }
  } catch {
    return fail(ERRORS.genericFailed);
  }
}

module.exports = {
  ACTION_DEFS,
  validateAction,
  executeAction
};
