'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const { EventEmitter } = require('node:events');
const { ACTION_DEFS, validateAction, executeAction } = require('../src/action-win');

function fakeSpawn(config = {}) {
  const calls = [];
  const spawn = (command, args, options = {}) => {
    calls.push({ command, args, options });
    const child = new EventEmitter();
    child.pid = 4242;
    child.unref = () => {
      child.unrefCalled = true;
    };
    process.nextTick(() => {
      if (config.error) {
        child.emit('error', config.error);
        return;
      }
      child.emit('spawn');
      child.emit('close', config.code === undefined ? 0 : config.code, null);
    });
    return child;
  };
  return { spawn, calls };
}

function fakeShell() {
  const calls = [];
  return {
    calls,
    shell: {
      openExternal: async (url) => {
        calls.push(url);
      }
    }
  };
}

function fakeImage(buffer) {
  return {
    isEmpty: () => false,
    toPNG: () => buffer
  };
}

function screenshotDeps({ sources = [], screen, writeError, getSourcesError } = {}) {
  const userData = 'C:\\fake-user-data';
  const calls = { mkdir: [], write: [] };
  let capturedOptions = null;

  const deps = {
    desktopCapturer: {
      getSources: async (options) => {
        capturedOptions = options;
        if (getSourcesError) throw getSourcesError;
        return sources;
      }
    },
    app: {
      getPath: (name) => {
        assert.equal(name, 'userData');
        return userData;
      }
    },
    fs: {
      mkdirSync: (dir, options) => {
        calls.mkdir.push({ dir, options });
      },
      writeFileSync: (file, data, options) => {
        if (writeError) throw writeError;
        calls.write.push({ file, data, options });
      }
    },
    path
  };

  if (screen) deps.screen = screen;
  return { deps, calls, userData, getCapturedOptions: () => capturedOptions };
}

test('ACTION_DEFS exposes only the seven whitelisted actions', () => {
  assert.deepEqual(Object.keys(ACTION_DEFS).sort(), [
    'lock',
    'media',
    'minimize_all',
    'open_app',
    'open_url',
    'screenshot',
    'volume'
  ]);
  assert.equal(ACTION_DEFS.open_app.confirm, false);
  assert.equal(ACTION_DEFS.open_url.confirm, true);
  assert.equal(ACTION_DEFS.volume.confirm, false);
  assert.equal(ACTION_DEFS.media.confirm, false);
  assert.equal(ACTION_DEFS.lock.confirm, true);
  assert.equal(ACTION_DEFS.minimize_all.confirm, false);
  assert.equal(ACTION_DEFS.screenshot.confirm, true);
  assert.ok(Object.isFrozen(ACTION_DEFS));
});

test('validateAction accepts well-formed actions and keeps the confirm flag', () => {
  const cases = [
    [{ type: 'open_app', args: { app: 'chrome' } }, 'open_app', { app: 'chrome' }, false],
    [{ type: 'open_app', args: { app: 'edge' } }, 'open_app', { app: 'edge' }, false],
    [{ type: 'open_app', args: { app: 'notepad' } }, 'open_app', { app: 'notepad' }, false],
    [{ type: 'open_app', args: { app: 'explorer' } }, 'open_app', { app: 'explorer' }, false],
    [{ type: 'open_app', args: { app: 'calculator' } }, 'open_app', { app: 'calculator' }, false],
    [{ type: 'open_url', args: { url: 'https://example.com/a?b=1#c' } }, 'open_url', null, true],
    [{ type: 'volume', args: { direction: 'up' } }, 'volume', { direction: 'up' }, false],
    [{ type: 'volume', args: { direction: 'down' } }, 'volume', { direction: 'down' }, false],
    [{ type: 'volume', args: { direction: 'mute' } }, 'volume', { direction: 'mute' }, false],
    [{ type: 'media', args: { command: 'play_pause' } }, 'media', { command: 'play_pause' }, false],
    [{ type: 'media', args: { command: 'next' } }, 'media', { command: 'next' }, false],
    [{ type: 'media', args: { command: 'prev' } }, 'media', { command: 'prev' }, false],
    [{ type: 'lock' }, 'lock', {}, true],
    [{ type: 'lock', args: {} }, 'lock', {}, true],
    [{ type: 'minimize_all' }, 'minimize_all', {}, false],
    [{ type: 'screenshot' }, 'screenshot', {}, true]
  ];

  for (const [payload, type, args, confirm] of cases) {
    const result = validateAction(payload);
    assert.equal(result.ok, true, JSON.stringify(payload));
    assert.equal(result.action.type, type);
    assert.equal(result.action.confirm, confirm);
    if (args) assert.deepEqual(result.action.args, args);
  }
});

test('validateAction accepts parser-shaped payloads with extra top-level fields', () => {
  const result = validateAction({
    type: 'open_app',
    args: { app: 'edge' },
    label: '打开 Edge',
    confirm: true
  });
  assert.equal(result.ok, true);
  assert.deepEqual(result.action, {
    type: 'open_app',
    args: { app: 'edge' },
    confirm: false
  });
});

test('validateAction rejects unknown or malformed action envelopes', () => {
  const invalid = [
    null,
    undefined,
    'open_app',
    42,
    [],
    {},
    { type: 'shell', args: { command: 'whoami' } },
    { type: 'task_add', args: { text: 'x' } },
    { type: 'focus_start', args: { minutes: 25 } },
    { type: '__proto__', args: {} },
    { type: 'toString', args: {} },
    { type: 7, args: {} },
    { type: 'lock', args: null },
    { type: 'lock', args: { extra: true } },
    { type: 'open_app', args: { app: 'chrome', extra: 'x' } }
  ];

  for (const payload of invalid) {
    const result = validateAction(payload);
    assert.equal(result.ok, false, JSON.stringify(payload));
    assert.equal(typeof result.error, 'string');
  }

  const throwingPayload = {
    get type() {
      throw new Error('boom');
    }
  };
  assert.equal(validateAction(throwingPayload).ok, false);

  const throwingArgs = {
    type: 'lock',
    get args() {
      throw new Error('boom');
    }
  };
  assert.equal(validateAction(throwingArgs).ok, false);
});

test('validateAction enforces the open_app fixed whitelist', () => {
  const rejected = [
    { app: '' },
    { app: 'Chrome' },
    { app: 'chrome.exe' },
    { app: 'C:\\Program Files\\Google\\Chrome\\chrome.exe' },
    { app: 'chrome & calc.exe' },
    { app: 'chrome\"><script>' },
    { app: 123 },
    { app: null },
    {}
  ];

  for (const args of rejected) {
    const result = validateAction({ type: 'open_app', args });
    assert.equal(result.ok, false, JSON.stringify(args));
  }

  assert.match(
    validateAction({ type: 'open_app', args: { app: 'powershell' } }).error,
    /应用/
  );
});

test('validateAction accepts only http/https URLs without credentials', () => {
  const accepted = [
    'https://example.com',
    'http://example.com/path?q=1#top',
    'HTTPS://EXAMPLE.COM',
    'https://example.com:8443/a',
    '  https://example.com/path  '
  ];

  for (const url of accepted) {
    const result = validateAction({ type: 'open_url', args: { url } });
    assert.equal(result.ok, true, url);
    assert.match(result.action.args.url, /^https?:\/\//i);
  }

  assert.equal(
    validateAction({ type: 'open_url', args: { url: '  https://example.com/path  ' } })
      .action.args.url,
    'https://example.com/path'
  );

  const rejected = [
    ['javascript:alert(1)', /http/],
    ['file:///C:/Windows/win.ini', /http/],
    ['ftp://example.com/file', /http/],
    ['data:text/html,<script>alert(1)</script>', /http/],
    ['https://user:pass@example.com', /账号|密码/],
    ['https://user@example.com', /账号|密码/],
    ['https://example.com/a b', /空白/],
    ['https://example.com/a\nb', /空白/],
    ['//example.com', /格式/],
    ['http://', /格式/],
    ['', /缺少/],
    [42, /格式/],
    ['https://example.com/?q=' + 'a'.repeat(2048), /过长/]
  ];

  for (const [url, pattern] of rejected) {
    const result = validateAction({ type: 'open_url', args: { url } });
    assert.equal(result.ok, false, String(url));
    assert.match(result.error, pattern, String(url));
  }

  const prefix = 'https://example.com/';
  const exact = prefix + 'a'.repeat(2048 - prefix.length);
  assert.equal(exact.length, 2048);
  assert.equal(validateAction({ type: 'open_url', args: { url: exact } }).ok, true);
});

test('validateAction rejects bad volume and media values', () => {
  for (const direction of ['louder', '', 'UP', 1, null]) {
    assert.equal(validateAction({ type: 'volume', args: { direction } }).ok, false);
  }
  for (const command of ['pause', '', 'NEXT', 1, null]) {
    assert.equal(validateAction({ type: 'media', args: { command } }).ok, false);
  }
});

test('open_app launches only the fixed command table', async () => {
  const expected = {
    chrome: 'chrome',
    edge: 'msedge',
    notepad: 'notepad.exe',
    explorer: 'explorer.exe',
    calculator: 'calc.exe'
  };

  for (const [app, target] of Object.entries(expected)) {
    const { spawn, calls } = fakeSpawn();
    const result = await executeAction({ type: 'open_app', args: { app } }, { spawn });

    assert.equal(result.ok, true, app);
    assert.equal(calls.length, 1);
    assert.equal(calls[0].command, 'cmd.exe');
    assert.deepEqual(calls[0].args, ['/d', '/c', 'start', '', target]);
    assert.equal(calls[0].options.detached, true);
    assert.equal(calls[0].options.stdio, 'ignore');
    assert.equal(calls[0].options.windowsHide, true);
  }
});

test('open_app uses a known install path when available', async () => {
  const path = require('node:path');
  const { spawn, calls } = fakeSpawn();
  const expected = path.join(process.env.ProgramFiles || 'C:\\Program Files', 'Tencent', 'Weixin', 'Weixin.exe');
  const result = await executeAction(
    { type: 'open_app', args: { app: 'wechat' } },
    { spawn, fs: { existsSync: (candidate) => candidate === expected }, path }
  );

  assert.equal(result.ok, true);
  assert.equal(calls.length, 1);
  assert.equal(calls[0].command, expected);
  assert.deepEqual(calls[0].args, []);
  assert.equal(calls[0].options.detached, true);
});

test('open_app never reaches spawn for an unlisted app (including injection attempts)', async () => {
  const attempts = [
    'chrome & calc.exe',
    'chrome.exe',
    'C:\\Windows\\System32\\calc.exe',
    'powershell -Command whoami',
    'CHROME'
  ];

  for (const app of attempts) {
    const { spawn, calls } = fakeSpawn();
    const result = await executeAction({ type: 'open_app', args: { app } }, { spawn });
    assert.equal(result.ok, false, app);
    assert.equal(calls.length, 0, app);
  }
});

test('open_app reports spawn failures without throwing', async () => {
  const errorSpawn = fakeSpawn({ error: new Error('ENOENT') });
  const errorResult = await executeAction(
    { type: 'open_app', args: { app: 'chrome' } },
    { spawn: errorSpawn.spawn }
  );
  assert.equal(errorResult.ok, false);
  assert.match(errorResult.error, /无法打开/);

  const nonZero = fakeSpawn({ code: 1 });
  const nonZeroResult = await executeAction(
    { type: 'open_app', args: { app: 'chrome' } },
    { spawn: nonZero.spawn }
  );
  // GUI apps may exit non-zero when another instance is already running; the
  // launch itself still succeeded.
  assert.equal(nonZeroResult.ok, true);

  const throwing = await executeAction(
    { type: 'open_app', args: { app: 'chrome' } },
    {
      spawn: () => {
        throw new Error('blocked');
      }
    }
  );
  assert.equal(throwing.ok, false);

  const missing = await executeAction({ type: 'open_app', args: { app: 'chrome' } }, {});
  assert.equal(missing.ok, false);
  assert.match(missing.error, /进程/);
});

test('open_url delegates only validated URLs to shell.openExternal', async () => {
  const { shell, calls } = fakeShell();
  const result = await executeAction(
    { type: 'open_url', args: { url: 'https://example.com/a?b=1' } },
    { shell }
  );
  assert.equal(result.ok, true);
  assert.deepEqual(calls, ['https://example.com/a?b=1']);
  assert.match(result.message, /浏览器/);

  const rejected = fakeShell();
  const rejectedResult = await executeAction(
    { type: 'open_url', args: { url: 'javascript:alert(1)' } },
    { shell: rejected.shell }
  );
  assert.equal(rejectedResult.ok, false);
  assert.equal(rejected.calls.length, 0);
});

test('open_url reports shell failures and missing dependencies', async () => {
  const failing = await executeAction(
    { type: 'open_url', args: { url: 'https://example.com' } },
    {
      shell: {
        openExternal: async () => {
          throw new Error('no browser');
        }
      }
    }
  );
  assert.equal(failing.ok, false);
  assert.match(failing.error, /链接/);

  const missing = await executeAction(
    { type: 'open_url', args: { url: 'https://example.com' } },
    {}
  );
  assert.equal(missing.ok, false);
  assert.match(missing.error, /打开链接/);
});

test('volume uses a constant PowerShell keybd_event script for each direction', async () => {
  const cases = [
    ['up', '0xAF'],
    ['down', '0xAE'],
    ['mute', '0xAD']
  ];

  for (const [direction, vk] of cases) {
    const { spawn, calls } = fakeSpawn();
    const result = await executeAction(
      { type: 'volume', args: { direction } },
      { spawn }
    );

    assert.equal(result.ok, true, direction);
    assert.equal(calls.length, 1);
    assert.equal(calls[0].command, 'powershell.exe');
    assert.deepEqual(calls[0].args.slice(0, 6), [
      '-NoLogo',
      '-NoProfile',
      '-NonInteractive',
      '-WindowStyle',
      'Hidden',
      '-Command'
    ]);
    assert.equal(calls[0].args.length, 7);

    const script = calls[0].args[6];
    assert.match(script, /keybd_event/);
    assert.match(script, /user32\.dll/);
    assert.match(script, new RegExp(`${vk}, 0, 0`));
    assert.match(script, new RegExp(`${vk}, 0, 2`));
    assert.doesNotMatch(script, /\$\{/);
  }
});

test('media uses a constant PowerShell keybd_event script for each command', async () => {
  const cases = [
    ['play_pause', '0xB3'],
    ['next', '0xB0'],
    ['prev', '0xB1']
  ];

  for (const [command, vk] of cases) {
    const { spawn, calls } = fakeSpawn();
    const result = await executeAction(
      { type: 'media', args: { command } },
      { spawn }
    );

    assert.equal(result.ok, true, command);
    assert.equal(calls[0].command, 'powershell.exe');
    const script = calls[0].args[calls[0].args.length - 1];
    assert.match(script, /keybd_event/);
    assert.match(script, new RegExp(`${vk}, 0, 0`));
    assert.match(script, new RegExp(`${vk}, 0, 2`));
  }
});

test('volume and media surface process failures and missing spawn', async () => {
  for (const action of [
    { type: 'volume', args: { direction: 'up' } },
    { type: 'media', args: { command: 'next' } }
  ]) {
    const failing = fakeSpawn({ code: 1 });
    const result = await executeAction(action, { spawn: failing.spawn });
    assert.equal(result.ok, false);

    const missing = await executeAction(action, {});
    assert.equal(missing.ok, false);
    assert.match(missing.error, /进程/);
  }
});

test('lock uses rundll32 only and reports failures', async () => {
  const { spawn, calls } = fakeSpawn();
  const result = await executeAction({ type: 'lock' }, { spawn });

  assert.equal(result.ok, true);
  assert.equal(calls.length, 1);
  assert.equal(calls[0].command, 'rundll32.exe');
  assert.deepEqual(calls[0].args, ['user32.dll,LockWorkStation']);
  assert.match(result.message, /锁定/);

  const failing = fakeSpawn({ code: 1 });
  const failedResult = await executeAction({ type: 'lock' }, { spawn: failing.spawn });
  assert.equal(failedResult.ok, false);
  assert.match(failedResult.error, /锁屏/);

  const missing = await executeAction({ type: 'lock' }, {});
  assert.equal(missing.ok, false);
});

test('minimize_all uses the constant Shell.Application COM script', async () => {
  const { spawn, calls } = fakeSpawn();
  const result = await executeAction({ type: 'minimize_all' }, { spawn });

  assert.equal(result.ok, true);
  assert.equal(calls[0].command, 'powershell.exe');
  const script = calls[0].args[calls[0].args.length - 1];
  assert.match(script, /Shell\.Application/);
  assert.match(script, /MinimizeAll\(\)/);
  assert.doesNotMatch(script, /\$\{/);

  const failing = fakeSpawn({ code: 1 });
  const failedResult = await executeAction(
    { type: 'minimize_all' },
    { spawn: failing.spawn }
  );
  assert.equal(failedResult.ok, false);
});

test('screenshot captures the primary display and writes a PNG under userData', async () => {
  const primaryBuffer = Buffer.from('primary-png');
  const secondaryBuffer = Buffer.from('secondary-png');
  const { deps, calls, userData, getCapturedOptions } = screenshotDeps({
    screen: {
      getPrimaryDisplay: () => ({
        id: 7,
        size: { width: 1280, height: 720 },
        scaleFactor: 2
      })
    },
    sources: [
      { id: 'screen:1', display_id: '1', thumbnail: fakeImage(secondaryBuffer) },
      { id: 'screen:7', display_id: '7', thumbnail: fakeImage(primaryBuffer) }
    ]
  });

  const result = await executeAction({ type: 'screenshot' }, deps);

  assert.equal(result.ok, true);
  assert.deepEqual(getCapturedOptions(), {
    types: ['screen'],
    thumbnailSize: { width: 2560, height: 1440 }
  });

  const directory = path.join(userData, 'screenshots');
  assert.deepEqual(calls.mkdir, [{ dir: directory, options: { recursive: true } }]);
  assert.equal(calls.write.length, 1);
  assert.equal(calls.write[0].file, result.path);
  assert.ok(result.path.startsWith(directory + path.sep));
  assert.match(
    path.basename(result.path),
    /^screenshot-\d{4}-\d{2}-\d{2}T\d{2}-\d{2}-\d{2}-\d{3}Z\.png$/
  );
  assert.strictEqual(calls.write[0].data, primaryBuffer);
  assert.deepEqual(calls.write[0].options, { mode: 0o600 });
  assert.match(result.message, /截图/);
});

test('screenshot falls back to display 0 and 1920x1080 without the screen dependency', async () => {
  const zeroBuffer = Buffer.from('display-zero');
  const otherBuffer = Buffer.from('display-five');
  const { deps, calls, getCapturedOptions } = screenshotDeps({
    sources: [
      { id: 'screen:5', display_id: '5', thumbnail: fakeImage(otherBuffer) },
      { id: 'screen:0', display_id: '0', thumbnail: fakeImage(zeroBuffer) }
    ]
  });

  const result = await executeAction({ type: 'screenshot' }, deps);

  assert.equal(result.ok, true);
  assert.deepEqual(getCapturedOptions(), {
    types: ['screen'],
    thumbnailSize: { width: 1920, height: 1080 }
  });
  assert.strictEqual(calls.write[0].data, zeroBuffer);
});

test('screenshot rejects empty capture results and empty images', async () => {
  const emptySources = screenshotDeps({ sources: [] });
  const noSources = await executeAction({ type: 'screenshot' }, emptySources.deps);
  assert.equal(noSources.ok, false);
  assert.match(noSources.error, /屏幕/);
  assert.equal(emptySources.calls.write.length, 0);

  const emptyImage = screenshotDeps({
    sources: [
      {
        id: 'screen:0',
        display_id: '0',
        thumbnail: { isEmpty: () => true, toPNG: () => Buffer.from('x') }
      }
    ]
  });
  const emptyImageResult = await executeAction({ type: 'screenshot' }, emptyImage.deps);
  assert.equal(emptyImageResult.ok, false);
  assert.equal(emptyImage.calls.write.length, 0);

  const emptyPng = screenshotDeps({
    sources: [
      {
        id: 'screen:0',
        display_id: '0',
        thumbnail: { isEmpty: () => false, toPNG: () => Buffer.alloc(0) }
      }
    ]
  });
  const emptyPngResult = await executeAction({ type: 'screenshot' }, emptyPng.deps);
  assert.equal(emptyPngResult.ok, false);
  assert.equal(emptyPng.calls.write.length, 0);
});

test('screenshot reports capture and save failures without leaking raw errors', async () => {
  const captureError = screenshotDeps({
    sources: [],
    getSourcesError: new Error('C:\\secret\\path')
  });
  const captureResult = await executeAction({ type: 'screenshot' }, captureError.deps);
  assert.equal(captureResult.ok, false);
  assert.match(captureResult.error, /屏幕/);
  assert.doesNotMatch(captureResult.error, /secret/);

  const writeError = screenshotDeps({
    sources: [
      { id: 'screen:0', display_id: '0', thumbnail: fakeImage(Buffer.from('png')) }
    ],
    writeError: new Error('disk full at C:\\secret')
  });
  const writeResult = await executeAction({ type: 'screenshot' }, writeError.deps);
  assert.equal(writeResult.ok, false);
  assert.match(writeResult.error, /保存/);
  assert.doesNotMatch(writeResult.error, /secret/);

  const missingCapturer = await executeAction(
    { type: 'screenshot' },
    { app: { getPath: () => 'C:\\x' }, fs: {}, path }
  );
  assert.equal(missingCapturer.ok, false);
  assert.match(missingCapturer.error, /截图/);
});

test('executeAction re-validates and performs no side effect for invalid actions', async () => {
  const { spawn, calls } = fakeSpawn();
  const shell = fakeShell();
  const invalidActions = [
    null,
    { type: 'shell', args: { command: 'whoami' } },
    { type: 'open_app', args: { app: 'chrome & calc.exe' } },
    { type: 'open_url', args: { url: 'javascript:alert(1)' } },
    { type: 'volume', args: { direction: 'max' } },
    { type: 'lock', args: { extra: true } }
  ];

  for (const action of invalidActions) {
    const result = await executeAction(action, { spawn, shell: shell.shell });
    assert.equal(result.ok, false, JSON.stringify(action));
    assert.equal(calls.length, 0);
    assert.equal(shell.calls.length, 0);
  }
});

test('executeAction always resolves to a plain result object', async () => {
  const rejects = await executeAction(
    { type: 'open_url', args: { url: 'https://example.com' } },
    {
      shell: {
        openExternal: () => {
          throw new Error('sync failure');
        }
      }
    }
  );
  assert.equal(rejects.ok, false);
  assert.equal('stack' in rejects, false);

  const noDeps = await executeAction({ type: 'screenshot' }, undefined);
  assert.equal(noDeps.ok, false);
  assert.equal(typeof noDeps.error, 'string');
});
