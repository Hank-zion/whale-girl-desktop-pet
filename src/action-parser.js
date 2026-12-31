/*
 * PetActionParser — L1 whitelist command parser.
 *
 * Pure and side-effect free: no Electron, fs, network, storage, or user config.
 * UMD: Node `require('./action-parser')` or browser `<script>` ->
 * `window.PetActionParser`.
 *
 * parseAction(text) -> null | {
 *   type: 'open_app'|'open_url'|'volume'|'media'|'lock'|'minimize_all'|
 *         'screenshot'|'task_add'|'focus_start',
 *   args: object,
 *   label: string,
 *   confirm: boolean
 * }
 */
(function (root, factory) {
  'use strict';

  var api = factory();
  if (typeof module === 'object' && module && module.exports) {
    module.exports = api;
  }
  if (root && typeof root === 'object') {
    root.PetActionParser = api;
  }
})(typeof window !== 'undefined' ? window : null, function () {
  'use strict';

  var CONFIRM = {
    open_app: false,
    open_url: true,
    lock: true,
    screenshot: true,
    volume: false,
    media: false,
    minimize_all: false,
    task_add: false,
    focus_start: false
  };

  // Optional polite / pet-name lead-ins and sentence-final particles.
  var LEAD =
    '(?:(?:你好|嗨|嘿|小深|鲸小深|大肥鱼|大肥魚|肥鱼|请你|请|麻烦你|麻烦|你能不能|你能|帮我|帮忙|给我|可以|能不能|能否|能|我想要|我想|我要)' +
    '\\s*[,，。.!！?？~～、]?\\s*)*';
  var TAIL =
    '(?:\\s*(?:吧|呀|啊|哦|呗|嘛|一下|谢谢|多谢|好吗|吗|可以吗|行吗|please|thanks|thank\\s+you))?';

  function full(core) {
    return new RegExp('^' + LEAD + '(?:' + core + ')' + TAIL + '$', 'i');
  }

  function hasAny(regexes, text) {
    for (var i = 0; i < regexes.length; i += 1) {
      if (regexes[i].test(text)) {
        return true;
      }
    }
    return false;
  }

  function normalizeText(text) {
    return String(text)
      .normalize('NFKC')
      .replace(/[\u200B-\u200D\uFEFF]/g, '')
      .replace(/[\u3000\t\r\n]+/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function stripOuter(text) {
    return text
      .replace(/^[\s"'“”‘’「」『』()（）\[\]【】<>《》,，.。!！?？;；:：~～、…\-—]+/, '')
      .replace(/[\s"'“”‘’「」『』()（）\[\]【】<>《》,，.。!！?？;；:：~～、…\-—]+$/, '');
  }

  var URL_BODY = "[A-Za-z0-9\\-._~:/?#\\[\\]@!$&'()*+,;=%]+";
  var URL_RE = new RegExp(
    '^' + LEAD +
      '(?:打开|访问|浏览|前往|转到|open|visit|go\\s+to|browse|navigate\\s+to)' +
      '\\s*(?:一下)?\\s*' +
      '(?:链接|网址|网页|这个链接|这个网址|the\\s+link|this\\s+link|the\\s+url|url)?\\s*' +
      '(https?:\\/\\/' + URL_BODY + ')' +
      TAIL + '$',
    'i'
  );

  function validUrl(raw) {
    if (!raw || raw.length > 2048) {
      return null;
    }
    try {
      var parsed = new URL(raw);
      if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
        return null;
      }
      // Never accept URLs carrying credentials.
      if (parsed.username || parsed.password) {
        return null;
      }
      return raw;
    } catch (err) {
      return null;
    }
  }

  var APP_SPECS = [
    {
      app: 'chrome',
      name: 'Chrome',
      alias: 'chrome(?:\\s*(?:浏览器|browser))?|谷歌浏览器|google\\s+chrome'
    },
    {
      app: 'edge',
      name: 'Edge',
      alias: 'edge(?:\\s*(?:浏览器|browser))?|微软浏览器|浏览器'
    },
    {
      app: 'notepad',
      name: '记事本',
      alias: 'notepad|记事本'
    },
    {
      app: 'explorer',
      name: '文件资源管理器',
      alias: 'explorer|文件资源管理器|资源管理器|文件管理器'
    },
    {
      app: 'calculator',
      name: '计算器',
      alias: 'calculator|calc|计算器'
    },
    {
      app: 'douyin',
      name: '抖音',
      alias: 'douyin|抖音'
    },
    {
      app: 'wechat',
      name: '微信',
      alias: 'wechat|微信'
    },
    {
      app: 'qq',
      name: 'QQ',
      alias: 'qq|腾讯\\s*qq'
    },
    {
      app: 'vscode',
      name: 'VS Code',
      alias: 'vscode|vs\\s*code|visual\\s+studio\\s+code|代码编辑器'
    },
    {
      app: 'steam',
      name: 'Steam',
      alias: 'steam'
    },
    {
      app: 'spotify',
      name: 'Spotify',
      alias: 'spotify'
    },
    {
      app: 'blender',
      name: 'Blender',
      alias: 'blender'
    },
    {
      app: 'word',
      name: 'Word',
      alias: 'word|微软\\s*word'
    },
    {
      app: 'excel',
      name: 'Excel',
      alias: 'excel|微软\\s*excel'
    },
    {
      app: 'powerpoint',
      name: 'PowerPoint',
      alias: 'powerpoint|ppt|幻灯片|演示文稿'
    },
    {
      app: 'wps',
      name: 'WPS',
      alias: 'wps'
    },
    {
      app: 'terminal',
      name: '终端',
      alias: 'terminal|终端|命令提示符|cmd|powershell|windows\\s+terminal'
    },
    {
      app: 'task_manager',
      name: '任务管理器',
      alias: 'task\\s*manager|任务管理器'
    }
  ].map(function (spec) {
    spec.re = full(
      '(?:打开(?:一下|个)?|启动(?:一下)?|运行(?:一下)?|开启|开(?:一下)?|open|launch|run|start|activate)' +
        '\\s*(?:the\\s+|a\\s+)?(?:app\\s+)?(?:' + spec.alias + ')' +
        '\\s*(?:软件|应用|程序|app)?'
    );
    spec.re2 = full(
      '(?:把|将|给我|帮我)?\\s*(?:' + spec.alias + ')\\s*' +
        '(?:打开(?:一下)?|启动(?:一下)?|运行(?:一下)?|开启|开(?:一下)?)'
    );
    return spec;
  });

  var VOLUME_UP = [
    '(?:把|将)?(?:系统)?(?:音量|声音)(?:调大|调高|增大|提高|开大|加大|放大|大一点|大点|大一些)(?:一点|一点儿|一些|点儿)?',
    '(?:调大|调高|增大|提高|开大|加大|放大)(?:一下)?(?:系统)?(?:音量|声音)',
    '(?:系统)?(?:音量|声音)\\s*\\+',
    '(?:大声点|大点声|大声一点|大声点儿)',
    '(?:turn\\s+up\\s+(?:the\\s+)?volume|(?:turn\\s+)?(?:the\\s+)?volume\\s+up|increase\\s+(?:the\\s+)?volume|raise\\s+(?:the\\s+)?volume|volume\\s+(?:up|higher)|louder)'
  ].map(full);

  var VOLUME_DOWN = [
    '(?:把|将)?(?:系统)?(?:音量|声音)(?:调小|调低|减小|降低|关小|放小|小一点|小点|小一些)(?:一点|一点儿|一些|点儿)?',
    '(?:调小|调低|减小|降低|关小|放小)(?:一下)?(?:系统)?(?:音量|声音)',
    '(?:系统)?(?:音量|声音)\\s*-',
    '(?:小点声|小声点|小声一点|小点儿声)',
    '(?:turn\\s+down\\s+(?:the\\s+)?volume|(?:turn\\s+)?(?:the\\s+)?volume\\s+down|decrease\\s+(?:the\\s+)?volume|lower\\s+(?:the\\s+)?volume|volume\\s+(?:down|lower)|quieter)'
  ].map(full);

  var VOLUME_MUTE = [
    '(?:静音|一键静音|开启静音|关闭声音|关掉声音|关闭音量|关掉音量|音量(?:关闭|关掉|静音)|声音(?:关闭|关掉))',
    '(?:把|将)?(?:系统)?(?:音量|声音)(?:关闭|关掉)',
    '(?:mute|mute\\s+(?:the\\s+)?(?:volume|sound)|turn\\s+off\\s+(?:the\\s+)?(?:sound|volume))'
  ].map(full);

  var MEDIA_NEXT = [
    '(?:播放|放|来|听|切到|切换到)?\\s*(?:下一首|下一曲|下一首歌|下首歌)(?:歌|音乐|曲子)?',
    '(?:play\\s+)?next(?:\\s+(?:track|song|music))?'
  ].map(full);

  var MEDIA_PREV = [
    '(?:播放|放|来|听|切到|切换到)?\\s*(?:上一首|上一曲|上一首歌|上首歌)(?:歌|音乐|曲子)?',
    '(?:play\\s+)?(?:previous|prev)(?:\\s+(?:track|song|music))?'
  ].map(full);

  var MEDIA_PLAY_PAUSE = [
    '(?:播放\\s*[/／]?\\s*暂停|播放暂停|暂停播放|(?:开始|继续)?\\s*播放(?:音乐|歌曲|视频)?|暂停(?:一下)?(?:音乐|歌曲|视频)?|继续播放|play\\s*[/／]?\\s*pause|play\\s+pause|toggle\\s+(?:playback|play|pause)|resume|pause|play)'
  ].map(full);

  var LOCK = [
    '(?:锁屏|锁定屏幕|锁定电脑|锁定计算机|锁一下屏|锁屏幕|锁电脑|锁计算机|锁上屏幕|锁上电脑)',
    '(?:lock\\s+(?:the\\s+)?(?:screen|computer|pc|workstation|machine)|lock\\s+screen)'
  ].map(full);

  var MINIMIZE = [
    '(?:显示桌面|显示一下桌面|回到桌面|最小化所有窗口|最小化全部窗口|最小化所有|最小化全部)',
    '(?:minimize\\s+all(?:\\s+windows)?|minimize\\s+everything|show\\s+(?:the\\s+)?desktop)'
  ].map(full);

  var SCREENSHOT = [
    '(?:截个屏|截屏|截个图|截图|截一下屏|截一张图|屏幕截图|屏幕截屏|抓屏|抓个屏)',
    '(?:screen[\\s-]*shot|screenshot|take\\s+(?:a\\s+)?screenshot|grab\\s+(?:a\\s+)?screenshot|capture\\s+(?:the\\s+)?screen)'
  ].map(full);

  var TASK_CN = new RegExp(
    '^' + LEAD +
      '(?:记一下|记下|记录一下|记一笔|添加待办|添加任务|加个待办|新建待办|新建任务|创建待办|创建任务|添加一个待办|新建一个待办)' +
      '\\s*(?:[:：,，\\-]\\s*)?(.+)$',
    'i'
  );
  var TASK_CN_COLON = new RegExp(
    '^' + LEAD + '(?:待办|任务)\\s*[:：]\\s*(.+)$',
    'i'
  );
  var TASK_EN = new RegExp(
    '^' + LEAD +
      '(?:add\\s+(?:a\\s+)?task|add\\s+to\\s+(?:my\\s+)?to-?do|todo\\b|note\\b)' +
      '\\s*(?:[:：,，\\-]\\s*)?(.+)$',
    'i'
  );

  var FOCUS_CN = new RegExp(
    '^' + LEAD +
      '(?:开始|进入|开启|来个|来一个)?\\s*(?:专注|番茄钟|番茄工作法)\\s*' +
      '(\\d+|[零〇一二两三四五六七八九十百]+)\\s*' +
      '(?:分钟|分|min|mins|minutes?)\\s*' +
      TAIL + '$',
    'i'
  );
  var FOCUS_EN = new RegExp(
    '^' + LEAD +
      '(?:start\\s+)?(?:a\\s+)?focus(?:\\s+(?:session|timer))?(?:\\s+for)?\\s*' +
      '(\\d+)\\s*(?:minutes?|mins?|min|m)\\s*' +
      TAIL + '$',
    'i'
  );

  var CN_DIGITS = {
    '零': 0,
    '〇': 0,
    '一': 1,
    '二': 2,
    '两': 2,
    '三': 3,
    '四': 4,
    '五': 5,
    '六': 6,
    '七': 7,
    '八': 8,
    '九': 9
  };

  function parseCount(token) {
    if (/^\d+$/.test(token)) {
      return parseInt(token, 10);
    }

    // Colloquial tens after 百: 一百二 = 120 (0 is not implied here).
    var hundred = token.indexOf('百');
    if (hundred !== -1) {
      var rest = token.slice(hundred + 1);
      if (rest && !/[十零〇]/.test(rest)) {
        if (rest.length !== 1 || !/^[一二两三四五六七八九]$/.test(token.slice(0, hundred))) {
          return NaN;
        }
        return CN_DIGITS[token.charAt(hundred - 1)] * 100 + CN_DIGITS[rest] * 10;
      }
    }

    var total = 0;
    var num = 0;
    for (var i = 0; i < token.length; i += 1) {
      var ch = token.charAt(i);
      if (Object.prototype.hasOwnProperty.call(CN_DIGITS, ch)) {
        num = CN_DIGITS[ch];
      } else if (ch === '十') {
        total += (num || 1) * 10;
        num = 0;
      } else if (ch === '百') {
        total += (num || 1) * 100;
        num = 0;
      } else {
        return NaN;
      }
    }
    return total + num;
  }

  function cleanTaskText(raw) {
    var text = raw.trim();
    text = text.replace(/^["'“”‘’「」『』]+/, '').replace(/["'“”‘’「」『』]+$/, '');
    text = text.replace(/[。！？!?；;，,]+$/, '').trim();
    return text;
  }

  function make(type, args, label) {
    return {
      type: type,
      args: args,
      label: label,
      confirm: CONFIRM[type]
    };
  }

  function parseAction(text) {
    if (typeof text !== 'string') {
      return null;
    }

    var input = normalizeText(text);
    if (!input) {
      return null;
    }
    input = stripOuter(input);
    if (!input) {
      return null;
    }

    var urlMatch = URL_RE.exec(input);
    if (urlMatch) {
      var url = validUrl(urlMatch[1]);
      return url ? make('open_url', { url: url }, '打开链接 ' + url) : null;
    }

    for (var i = 0; i < APP_SPECS.length; i += 1) {
      if (APP_SPECS[i].re.test(input) || APP_SPECS[i].re2.test(input)) {
        return make('open_app', { app: APP_SPECS[i].app }, '打开 ' + APP_SPECS[i].name);
      }
    }

    if (hasAny(VOLUME_UP, input)) {
      return make('volume', { direction: 'up' }, '调大音量');
    }
    if (hasAny(VOLUME_DOWN, input)) {
      return make('volume', { direction: 'down' }, '调小音量');
    }
    if (hasAny(VOLUME_MUTE, input)) {
      return make('volume', { direction: 'mute' }, '静音');
    }
    if (hasAny(MEDIA_NEXT, input)) {
      return make('media', { command: 'next' }, '下一首');
    }
    if (hasAny(MEDIA_PREV, input)) {
      return make('media', { command: 'prev' }, '上一首');
    }
    if (hasAny(MEDIA_PLAY_PAUSE, input)) {
      return make('media', { command: 'play_pause' }, '播放/暂停');
    }
    if (hasAny(LOCK, input)) {
      return make('lock', {}, '锁定电脑');
    }
    if (hasAny(MINIMIZE, input)) {
      return make('minimize_all', {}, '显示桌面');
    }
    if (hasAny(SCREENSHOT, input)) {
      return make('screenshot', {}, '截图');
    }

    var taskMatch = TASK_CN.exec(input) || TASK_CN_COLON.exec(input) || TASK_EN.exec(input);
    if (taskMatch) {
      var taskText = cleanTaskText(taskMatch[1]);
      if (taskText) {
        return make('task_add', { text: taskText }, '记录待办：' + taskText);
      }
    }

    var focusMatch = FOCUS_CN.exec(input) || FOCUS_EN.exec(input);
    if (focusMatch) {
      var minutes = parseCount(focusMatch[1]);
      if (Number.isInteger(minutes) && minutes >= 5 && minutes <= 120) {
        return make('focus_start', { minutes: minutes }, '开始专注 ' + minutes + ' 分钟');
      }
    }

    return null;
  }

  return { parseAction: parseAction };
});
