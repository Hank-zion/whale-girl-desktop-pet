const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const { parseAction } = require('../src/action-parser.js');

function expectAction(text, type, args, confirm) {
  const action = parseAction(text);
  assert.ok(action, `expected action for ${JSON.stringify(text)}`);
  assert.equal(action.type, type);
  assert.deepEqual(action.args, args);
  assert.equal(action.confirm, confirm);
  return action;
}

test('parses all whitelisted L1 commands', () => {
  expectAction('打开 Chrome', 'open_app', { app: 'chrome' }, false);
  expectAction('打开浏览器', 'open_app', { app: 'edge' }, false);
  expectAction('打开记事本', 'open_app', { app: 'notepad' }, false);
  expectAction('把记事本打开', 'open_app', { app: 'notepad' }, false);
  expectAction('记事本开一下', 'open_app', { app: 'notepad' }, false);
  expectAction('帮我开一下微信', 'open_app', { app: 'wechat' }, false);
  expectAction('打开一下微信', 'open_app', { app: 'wechat' }, false);
  expectAction('打开微信软件', 'open_app', { app: 'wechat' }, false);
  expectAction('打开计算器', 'open_app', { app: 'calculator' }, false);
  expectAction('打开微信', 'open_app', { app: 'wechat' }, false);
  expectAction('打开抖音', 'open_app', { app: 'douyin' }, false);
  expectAction('打开 Blender', 'open_app', { app: 'blender' }, false);
  expectAction('打开 VS Code', 'open_app', { app: 'vscode' }, false);
  expectAction('打开 https://example.com', 'open_url', { url: 'https://example.com' }, true);
  expectAction('音量调大', 'volume', { direction: 'up' }, false);
  expectAction('静音', 'volume', { direction: 'mute' }, false);
  expectAction('下一首', 'media', { command: 'next' }, false);
  expectAction('锁屏', 'lock', {}, true);
  expectAction('显示桌面', 'minimize_all', {}, false);
  expectAction('截个屏', 'screenshot', {}, true);
  expectAction('记一下 买牛奶', 'task_add', { text: '买牛奶' }, false);
  expectAction('专注 25 分钟', 'focus_start', { minutes: 25 }, false);
});

test('strips the nickname and polite lead-ins', () => {
  expectAction('大肥鱼，打开记事本。', 'open_app', { app: 'notepad' }, false);
  expectAction('大肥鱼 打开 Chrome', 'open_app', { app: 'chrome' }, false);
  expectAction('大肥鱼，把音量调大', 'volume', { direction: 'up' }, false);
  expectAction('大肥鱼，记一下 买牛奶', 'task_add', { text: '买牛奶' }, false);
  expectAction('请帮我打开 Edge 浏览器', 'open_app', { app: 'edge' }, false);
});

test('uses the updated direct-open confirm flags', () => {
  assert.equal(parseAction('打开记事本').confirm, false);
  assert.equal(parseAction('打开 https://example.com').confirm, true);
  assert.equal(parseAction('锁屏').confirm, true);
  assert.equal(parseAction('截个屏').confirm, true);
  assert.equal(parseAction('音量调大').confirm, false);
  assert.equal(parseAction('下一首').confirm, false);
  assert.equal(parseAction('显示桌面').confirm, false);
});

test('rejects ordinary chat and unknown apps', () => {
  for (const text of [
    '打开心扉',
    '我想打开浏览器看看新闻',
    '打开 Chrome 的快捷键是什么',
    '记住这个想法',
    '今天好累',
    '大肥鱼',
    '大肥鱼在吗',
    '谁是大肥鱼'
  ]) {
    assert.equal(parseAction(text), null, text);
  }
});

test('accepts only plain http(s) URLs', () => {
  assert.equal(parseAction('打开 javascript:alert(1)'), null);
  assert.equal(parseAction('打开 file:///C:/Windows/win.ini'), null);
  assert.equal(parseAction('打开 https://user:pass@example.com'), null);
  assert.equal(parseAction(`打开 https://example.com/${'a'.repeat(2100)}`), null);
  const action = parseAction('访问 https://example.com/a#b');
  assert.equal(action.type, 'open_url');
  assert.equal(action.args.url, 'https://example.com/a#b');
});

test('extracts task text and clamps focus minutes', () => {
  expectAction('记一下：买牛奶', 'task_add', { text: '买牛奶' }, false);
  expectAction('帮我记一下 买牛奶。', 'task_add', { text: '买牛奶' }, false);
  const focus = parseAction('专注 25 分钟');
  assert.equal(focus.type, 'focus_start');
  assert.equal(focus.confirm, false);
  assert.ok(focus.args.minutes >= 5 && focus.args.minutes <= 120);
});

test('normalizes full-width characters and punctuation', () => {
  expectAction('　打开　Ｃｈｒｏｍｅ　', 'open_app', { app: 'chrome' }, false);
  expectAction('“打开 Chrome”。', 'open_app', { app: 'chrome' }, false);
  expectAction('ＯＰＥＮ　ＥＤＧＥ！', 'open_app', { app: 'edge' }, false);
});

test('rejects non-string input safely', () => {
  for (const value of [null, undefined, 0, 123, {}, [], true]) {
    assert.equal(parseAction(value), null);
  }
});

test('loads as a browser global without CommonJS', () => {
  const source = fs.readFileSync(path.join(__dirname, '..', 'src', 'action-parser.js'), 'utf8');
  const sandbox = { window: {} };
  vm.runInNewContext(source, sandbox);
  assert.ok(sandbox.window.PetActionParser);
  const action = sandbox.window.PetActionParser.parseAction('大肥鱼，打开记事本');
  assert.equal(action.type, 'open_app');
  assert.equal(action.args.app, 'notepad');
  assert.equal(action.confirm, false);
});
