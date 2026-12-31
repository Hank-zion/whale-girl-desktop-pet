'use strict';

// Continuous perception: the pet's senses and working memory. Local
// signals only — foreground app, system idle time, clock — sampled in
// the main process and folded into a "situation" model: what the user
// is doing, for how long, whether they are away, and whether she
// should stay quiet. Window titles are used locally for classification
// hints and never leave the machine; the model only ever receives a
// category-level summary sentence.

const AWAY_IDLE_SECONDS = 5 * 60;
const RETURN_AWAY_MS = 10 * 60 * 1000;

const CATEGORY_LABELS = {
  coding: '写代码',
  meeting: '开会',
  writing: '写作',
  office: '处理文档',
  design: '做设计',
  chat: '聊天',
  browse: '浏览网页',
  media: '看视频听音乐',
  game: '玩游戏',
  other: '用电脑'
};

const APP_RULES = [
  ['meeting', /^(wemeetapp|wemeet|zoomhost|ms-teams|voovmeeting)$/i],
  ['coding', /^(codex|trae|windsurf|devenv|idea64|pycharm64|windowsterminal|pwsh|code - insiders)$/i],
  ['chat', /^(weixin|wxwork|feishu|dingtalk|qqnt|wecom|doubao|chatgpt|claude)$/i],
  ['media', /^(cloudmusic|qqmusic|bilibili|kuGou|potplayermini64)$/i],
  ['design', /^(jianyingpro|capcut|afterfx|resolve|sai2)$/i],
  ['browse', /^(msedge|360se|360chrome|qqbrowser|vivaldi)$/i],
  ['meeting', /zoom|teams|腾讯会议|tencent meeting|webex|飞书会议|钉钉会议|voov|gotomeeting|skype/i],
  ['coding', /visual studio code|^code$|cursor|webstorm|intellij|idea|pycharm|goland|clion|rider|android studio|xcode|sublime|notepad\+\+|windows terminal|powershell|cmd|git bash|alacritty|wezterm|vim|nvim|emacs/i],
  ['writing', /obsidian|notion|typora|bear|ulysses|scrivener|word|wps writer|markdown/i],
  ['office', /excel|powerpoint|wps|ksolaunch|et$|wpp$|libreoffice|numbers|keynote/i],
  ['design', /figma|photoshop|illustrator|sketch|blender|premiere|after effects|剪映|jianying|davinci|clip studio|paint tool sai|krita/i],
  ['chat', /微信|wechat|qq$|tim$|telegram|discord|slack|飞书|lark|钉钉|dingtalk|whatsapp|messenger/i],
  ['media', /spotify|网易云|qq音乐|apple music|youtube|bilibili|哔哩哔哩|netflix|爱奇艺|腾讯视频|优酷|vlc|potplayer|iina/i],
  ['game', /steam|epic games|原神|genshin|league of legends|英雄联盟|valorant|minecraft|roblox|battle\.net|wegame/i],
  ['browse', /chrome|edge|firefox|safari|arc$|brave|opera|vivaldi/i]
];

// Title hints only refine browser/app classification locally; the title
// itself is never stored in the situation or sent anywhere.
const TITLE_RULES = [
  ['meeting', /钉钉会议|正在开会|正在通话|会议进行中/i],
  ['meeting', /腾讯会议|zoom meeting|google meet|teams meeting|飞书会议/i],
  ['media', /youtube|bilibili|哔哩哔哩|netflix|爱奇艺|腾讯视频|优酷|直播/i],
  ['office', /腾讯文档|飞书文档|金山文档|石墨文档/i],
  ['design', /figma|即时设计|canva/i],
  ['chat', /chatgpt|deepseek|豆包|通义千问/i],
  ['coding', /github|gitlab|stack overflow|leetcode/i]
];

function classifyApp(app, title) {
  const name = String(app || '').trim().replace(/\.exe$/i, '');
  if (!name) return 'other';
  for (const [category, pattern] of APP_RULES) {
    if (pattern.test(name)) {
      if ((category === 'browse' || category === 'chat') && title) {
        for (const [hinted, titlePattern] of TITLE_RULES) {
          if ((category === "browse" || hinted === "meeting") && titlePattern.test(String(title))) return hinted;
        }
      }
      return category;
    }
  }
  return 'other';
}

function timeBand(date) {
  const hour = date.getHours();
  if (hour < 5) return '深夜';
  if (hour < 8) return '清晨';
  if (hour < 12) return '上午';
  if (hour < 14) return '中午';
  if (hour < 18) return '下午';
  if (hour < 22) return '夜晚';
  return '深夜';
}

function createPerceptionState() {
  return {
    category: 'other',
    app: '',
    categorySince: 0,
    awaySince: 0,
    lastSampleAt: 0
  };
}

// Fold one sample into the state and return the current situation.
// `returned` is true exactly once, on the first sample after the user
// comes back from being away for a while.
function updatePerception(state, sample) {
  const now = sample.now || Date.now();
  const idleSeconds = Math.max(0, Number(sample.idleSeconds) || 0);
  const category = classifyApp(sample.app, sample.title);
  const away = idleSeconds >= AWAY_IDLE_SECONDS;

  if (!state.categorySince || category !== state.category) {
    state.category = category;
    state.categorySince = now;
  }
  state.app = String(sample.app || '').slice(0, 80);
  state.lastSampleAt = now;

  let returned = false;
  if (away) {
    if (!state.awaySince) state.awaySince = now - idleSeconds * 1000;
  } else if (state.awaySince) {
    returned = now - state.awaySince >= RETURN_AWAY_MS;
    state.awaySince = 0;
    // A new sitting: the category session restarts on return.
    state.categorySince = now;
  }

  const sessionMinutes = Math.max(0, Math.floor((now - state.categorySince) / 60000));
  const situation = {
    category,
    label: CATEGORY_LABELS[category],
    app: state.app,
    sessionMinutes,
    idleMinutes: Math.floor(idleSeconds / 60),
    away,
    returned,
    quiet: category === 'meeting' && !away,
    timeBand: timeBand(new Date(now)),
    sampledAt: now
  };
  situation.summary = situationSummary(situation);
  return situation;
}

// The only perception text that may reach the model: category, rough
// duration, time band. No app names, no window titles.
function situationSummary(situation) {
  if (!situation) return '';
  if (situation.away) {
    return `用户离开电脑约 ${Math.max(1, situation.idleMinutes)} 分钟了，现在是${situation.timeBand}。`;
  }
  const duration = situation.sessionMinutes >= 5
    ? `，已经持续约 ${situation.sessionMinutes} 分钟`
    : '';
  const quiet = situation.quiet ? '她在开会时应该安静、简短。' : '';
  const late = situation.timeBand === '深夜' ? '夜深了，语气放轻一点。' : '';
  return `用户正在${situation.label}${duration}，现在是${situation.timeBand}。${quiet}${late}`;
}

module.exports = {
  AWAY_IDLE_SECONDS,
  RETURN_AWAY_MS,
  CATEGORY_LABELS,
  classifyApp,
  timeBand,
  createPerceptionState,
  updatePerception,
  situationSummary
};
