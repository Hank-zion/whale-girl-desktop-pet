'use strict';

const { execFile } = require('node:child_process');

const { helper } = require('./desktop-api');

function receipt(direction, state) {
  const failed = { ok: false, verified: false, error: '未能确认系统音量变化，请检查当前播放设备。' };
  if (!state || ![state.before, state.after].every(x => Number.isFinite(x) && x >= 0 && x <= 1) ||
      ![state.muted, state.silent].every(x => typeof x === 'boolean')) return failed;
  const { before, after, muted, silent } = state;
  if (direction === 'read') return { ok: true, verified: true, status: 'read' };
  const confirmed = message => ({ ok: true, verified: true, status: 'confirmed', message });
  if (direction === 'mute') return silent ? confirmed(muted ? '原本就是静音。' : '已确认系统静音。') : failed;
  const hint = silent ? '当前仍为静音。' : '';
  if (direction === 'up' && before === 1 && after === 1) return confirmed('音量已是最大。' + hint);
  if (direction === 'down' && before === 0 && after === 0) return confirmed('音量已是最低。' + hint);
  if ((direction === 'up' && after > before) || (direction === 'down' && after < before)) {
    return confirmed('系统音量现在是 ' + Math.round(after * 100) + '%。' + hint);
  }
  return failed;
}

function controlVolume(direction, run = execFile) {
  if (!['up','down','mute','read'].includes(direction)) return Promise.resolve(receipt(direction));
  return new Promise(resolve => {
    run(helper, ['volume'], {
      timeout: 7000, maxBuffer: 4096, env: { ...process.env, WHALE_AUDIO_REQUEST: direction }
    }, (error, stdout) => {
      let state;
      try { if (!error) state = JSON.parse(stdout.trim()); } catch { /* no readable state */ }
      resolve(receipt(direction, state));
    });
  });
}

module.exports = { controlVolume, receipt };
