const byId = (id) => document.getElementById(id);

const elements = {
  chatPanel: byId('chatPanel'),
  deskPanel: byId('deskPanel'),
  settingsPanel: byId('settingsPanel'),
  messages: byId('messages'),
  chatForm: byId('chatForm'),
  chatInput: byId('chatInput'),
  sendButton: byId('sendButton'),
  connectionStatus: byId('connectionStatus'),
  modelSelect: byId('modelSelect'),
  apiKeyInput: byId('apiKeyInput'),
  keyStatus: byId('keyStatus'),
  settingsMessage: byId('settingsMessage'),
  saveSettings: byId('saveSettings'),
  speechBubble: byId('speechBubble'),
  speechText: byId('speechText'),
  petStage: byId('petStage'),
  petCharacter: byId('petCharacter'),
  petMotion: byId('petMotion'),
  petLook: byId('petLook'),
  petEmote: byId('petEmote'),
  petImage: byId('petImage'),
  petAnimation: byId('petAnimation'),
  tryMotion: byId('tryMotion'),
  tryDerived: byId('tryDerived'),
  trySpray: byId('trySpray'),
  trySleep: byId('trySleep'),
  tryWalk: byId('tryWalk'),
  walkScene: byId('walkScene'),
  walkSceneVideo: byId('walkSceneVideo'),
  particleLayer: byId('particleLayer'),
  toggleTop: byId('toggleTop'),
  modeBadge: byId('modeBadge'),
  taskList: byId('taskList'),
  taskForm: byId('taskForm'),
  taskInput: byId('taskInput'),
  taskTime: byId('taskTime'),
  deskEmpty: byId('deskEmpty'),
  deskStatus: byId('deskStatus'),
  agentTaskForm: byId('agentTaskForm'),
  agentTaskInput: byId('agentTaskInput'),
  agentTaskList: byId('agentTaskList'),
  clearAgentTasks: byId('clearAgentTasks'),
  deskDate: byId('deskDate'),
  startFocus: byId('startFocus'),
  wrapUp: byId('wrapUp'),
  focusChip: byId('focusChip'),
  focusTime: byId('focusTime'),
  stopFocus: byId('stopFocus'),
  quickTalk: byId('quickTalk'),
  quickForm: byId('quickForm'),
  quickInput: byId('quickInput'),
  quickMic: byId('quickMic'),
  quickSpeakToggle: byId('quickSpeakToggle'),
  quickExpand: byId('quickExpand'),
  quickClose: byId('quickClose'),
  quickStatus: byId('quickStatus'),
  clipboardActions: byId('clipboardActions'),
  readClipboard: byId('readClipboard'),
  quickSend: document.querySelector('.quick-send'),
  toggleHotword: byId('toggleHotword'),
  hotwordBadge: byId('hotwordBadge'),
  toggleVoice: byId('toggleVoice'),
  voiceEnabled: byId('voiceEnabled'),
  voiceEngine: byId('voiceEngine'),
  voiceRate: byId('voiceRate'),
  edgeVoice: byId('edgeVoice'),
  edgeVoiceRow: byId('edgeVoiceRow'),
  deepseekVoiceRow: byId('deepseekVoiceRow'),
  voiceSelect: byId('voiceSelect'),
  testVoice: byId('testVoice'),
  voiceStatus: byId('voiceStatus'),
  hotwordEnabled: byId('hotwordEnabled'),
  hotwordStatus: byId('hotwordStatus'),
  localWakeEnabled: byId('localWakeEnabled'),
  localWakeStatus: byId('localWakeStatus'),
  micSensitivity: byId('micSensitivity'),
  controlEnabled: byId('controlEnabled'),
  autoStart: byId('autoStart'),
  customAppName: byId('customAppName'),
  addCustomApp: byId('addCustomApp'),
  scanApps: byId('scanApps'),
  customAppList: byId('customAppList'),
  contextEnabled: byId('contextEnabled'),
  currentAppStatus: byId('currentAppStatus'),
  proactiveEnabled: byId('proactiveEnabled'),
  autoHideFullscreen: byId('autoHideFullscreen'),
  agentBadge: byId('agentBadge'),
  scheduleActions: byId('scheduleActions'),
  localAgentEnabled: byId('localAgentEnabled'),
  memoryList: byId('memoryList'),
  memoryStats: byId('memoryStats'),
  memoryGraph: byId('memoryGraph'),
  memoryGraphWrap: byId('memoryGraphWrap'),
  memorySearch: byId('memorySearch'),
  memoryExpand: byId('memoryExpand'),
  memoryLegend: byId('memoryLegend'),
  memoryDetail: byId('memoryDetail'),
  autoMemoryEnabled: byId('autoMemoryEnabled'),
  reflectionEnabled: byId('reflectionEnabled'),
  perceptionEnabled: byId('perceptionEnabled'),
  perceptionStatus: byId('perceptionStatus'),
  perceptionPill: byId('perceptionPill'),
  drivesEnabled: byId('drivesEnabled'),
  activityLevel: byId('activityLevel'),
  drivesStatus: byId('drivesStatus'),
  skillsEnabled: byId('skillsEnabled'),
  skillList: byId('skillList'),
  skillName: byId('skillName'),
  skillApps: byId('skillApps'),
  addSkill: byId('addSkill'),
  skillActions: byId('skillActions'),
  reflectNow: byId('reflectNow'),
  memoryInput: byId('memoryInput'),
  addMemory: byId('addMemory'),
  clearMemory: byId('clearMemory'),
  openLogs: byId('openLogs'),
  checkUpdate: byId('checkUpdate'),
  applyUpdate: byId('applyUpdate'),
  updateStatus: byId('updateStatus'),
  controlBadge: byId('controlBadge'),
  controlConfirm: byId('controlConfirm'),
  controlConfirmTitle: byId('controlConfirmTitle'),
  controlConfirmDetail: byId('controlConfirmDetail'),
  controlAllow: byId('controlAllow'),
  controlCancel: byId('controlCancel'),
  notificationsEnabled: byId('notificationsEnabled'),
  petToolbar: document.querySelector('.pet-toolbar')
};

const persona = window.pet.getPersona();
const SECRETARY = persona.secretary || {};
const conversation = [];
let agentTasks = [];
let appState = { alwaysOnTop: true, hasApiKey: false, model: 'deepseek-flash', voiceId: 'stella', voiceEngine: 'edge', edgeVoice: 'zh-CN-XiaoxiaoNeural', voiceRate: '1.0', contextEnabled: true, localAgentEnabled: true, autoMemoryEnabled: true, reflectionEnabled: true, perceptionEnabled: true, drivesEnabled: true, skillsEnabled: true, activityLevel: 'normal', autoHideFullscreen: true, foreground: { app: '', title: '' }, edgeVoices: [], customApps: [], models: [], voices: [] };
let busy = false;
let typingElement = null;
let speechTimer = null;
let speechPersistent = false;
let activeScheduleReminder = null;
let scheduleAutoHideTimer = null;
let pointerStart = null;
let dragMoved = false;
let suppressClick = false;
let settingsReturn = 'pet';
let clickTimer = null;
let longPressTimer = null;
let dragState = null;
let ignoreMouseState = false;
let lastRapidAt = 0;
let rapidClicks = [];
let dragEndTimer = null;

const LIFE_KEY = 'whalePet.life.v2';
const DEFAULT_LIFE = {
  tasks: [],
  affinity: 0,
  pats: 0,
  totalDone: 0,
  lastSeen: 0,
  onboarded: false,
  lastBrief: '',
  lastWrap: '',
  lastNight: '',
  proactiveDate: '',
  proactiveCount: 0,
  speakReplies: false,
  hotword: false,
  hotwordHinted: false,
  localWake: false,
  wakeOnLaunch: true,
  micSensitivity: 'normal',
  notifications: true,
  lastTaskReminder: '',
  controlEnabled: false,
  autoStart: true,
  proactiveEnabled: true
};

let life = loadLife();
let mode = 'work';
let sleeping = false;
let sleepStartedAt = 0;
let thinkingTimer = null;
let thinkingActive = false;
let dragging = false;
let petting = false;
let focusEndsAt = 0;
let breakUntil = 0;
let focusTimer = null;
let idleTimer = null;
let blinkTimer = null;
let idleActionTimer = null;
let actionTimer = null;
let emoteTimer = null;
let lastIdleAction = '';
let previewAnimation = '';
let previewTimer = null;
let walkSceneTimer = null;
let clipboardDraft = '';
let memoryState = { facts: [], neurons: [], synapses: [], stats: { neurons: 0, synapses: 0 } };
let agentStatusState = null;
let lastForegroundApp = '';
let foregroundStartedAt = 0;
let lastProactiveAt = 0;
let proactiveTimer = null;
let windowExpanded = false;
let pendingControlAction = null;
let controlConfirmResolver = null;
let lifeSaveTimer = null;
let onboardTimer = null;
let lastInteraction = Date.now();
let lastCursor = null;
let idleLookUntil = 0;
let quickBusy = false;
let speakReplies = Boolean(life.speakReplies);
let audioPlayer = null;
let isRecording = false;
let recordChunks = [];
let mediaStream = null;
let audioCtx = null;
let sourceNode = null;
let processor = null;
let gainNode = null;
let recordTimer = null;
let lastNicknameReply = '';
let toolbarHideTimer = null;
let lastHotwordHeard = '';
let hotwordActive = false;
let hotwordStarting = false;
let hotwordBusy = false;
let hotwordStream = null;
let hotwordCtx = null;
let hotwordSource = null;
let hotwordProcessor = null;
let hotwordGain = null;
let hotwordChunks = [];
let hotwordSpeaking = false;
let hotwordLastVoiceAt = 0;
let hotwordStartedAt = 0;
let micSensitivity = 'normal';
let hotwordNoiseFloor = 0.006;
let hotwordThreshold = 0.014;
let hotwordCalibratingUntil = 0;
let pendingWakeCommand = false;
let wakeCommandTimer = null;
let continuousVoiceActive = false;
let continuousResumeTimer = null;
let speechPendingCount = 0;

// Streaming voice reply: sentences are synthesized and played one by one
// while the LLM answer is still arriving. speechSessionId invalidates any
// in-flight synthesis/playback (barge-in, close, new reply).
let speechSessionId = 0;
let speechQueue = [];
let speechPumpRunning = false;
let speechEndResolver = null;
let chatStreamActive = false;
let voiceReplyActive = false;

// Barge-in: a lightweight mic monitor that runs while TTS is playing.
let bargeInActive = false;
let bargeInStream = null;
let bargeInCtx = null;
let bargeInSource = null;
let bargeInProcessor = null;
let bargeInGain = null;
let bargeInLoudSince = 0;
let bargeInStartedAt = 0;

const MIC_SENSITIVITY_FACTOR = { high: 0.7, normal: 1, low: 1.35 };

function computeHotwordThreshold() {
  const factor = MIC_SENSITIVITY_FACTOR[micSensitivity] || 1;
  return Math.min(0.05, Math.max(0.009, hotwordNoiseFloor * 2.3 * factor));
}

const MODE_TEXT = {
  work: '工作中',
  rest: '休息中',
  night: '有点困',
  focus: '专注中',
  sleep: '做梦中'
};

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

function pick(items) {
  if (!Array.isArray(items) || items.length === 0) return '';
  return items[Math.floor(Math.random() * items.length)];
}

function line(key) {
  return pick(SECRETARY[key]) || pick(persona.clickReplies) || '……';
}

function todayKey(date = new Date()) {
  return `${date.getFullYear()}-${date.getMonth() + 1}-${date.getDate()}`;
}

function greetingForNow() {
  const hour = new Date().getHours();
  if (hour >= 5 && hour < 9) return '早。今天也一起。';
  if (hour >= 9 && hour < 12) return '上午好。先看看今天的便签？';
  if (hour >= 12 && hour < 14) return '中午好。吃过饭了吗？';
  if (hour >= 14 && hour < 18) return '下午好。要不要先挑一件最急的？';
  if (hour >= 18 && hour < 23) return '晚上好。今天辛苦了。';
  return '这么晚还在忙？我陪你一会儿。';
}

function loadLife() {
  const base = { ...DEFAULT_LIFE, tasks: [] };
  try {
    const raw = JSON.parse(localStorage.getItem(LIFE_KEY) || 'null');
    if (!raw || typeof raw !== 'object') return base;
    return {
      ...base,
      ...raw,
      tasks: Array.isArray(raw.tasks)
        ? raw.tasks
            .filter((task) => task && typeof task.text === 'string')
            .slice(0, 30)
            .map((task) => ({
              id: String(task.id || `${Date.now()}-${Math.random()}`),
              text: String(task.text).slice(0, 80),
              done: Boolean(task.done)
            }))
        : []
    };
  } catch {
    return base;
  }
}

function saveLife(immediate = false) {
  clearTimeout(lifeSaveTimer);
  const write = () => {
    const snapshot = { ...life, lastSeen: Date.now() };
    try {
      localStorage.setItem(LIFE_KEY, JSON.stringify(snapshot));
    } catch {
      // 本地存储失败不影响使用
    }
    try {
      window.pet.saveLifeFile(snapshot);
    } catch {
      // 固定文件写入失败时仍保留 localStorage
    }
  };
  if (immediate) write();
  else lifeSaveTimer = setTimeout(write, 250);
}

function formatTime() {
  return new Intl.DateTimeFormat('zh-CN', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false
  }).format(new Date());
}

function notifyDesktop(title, body) {
  if (life.notifications === false) return;
  try {
    window.pet.notify({ title, body });
  } catch {
    // 通知失败不影响主流程
  }
}

/* ---------------- L1 电脑控制 ---------------- */

function updateControlUI() {
  const enabled = life.controlEnabled === true;
  document.body.classList.toggle('control-on', enabled);
  elements.controlBadge.classList.toggle('is-hidden', !enabled);
  elements.controlEnabled.checked = enabled;
  try {
    window.pet.setControlEnabled(enabled);
  } catch {
    // 主进程还没准备好时忽略
  }
  if (!enabled) cancelControlConfirm();
}

function setControlEnabled(enabled, options = {}) {
  const { persist = true, announce = false } = options;
  life.controlEnabled = Boolean(enabled);
  if (persist) saveLife();
  updateControlUI();
  if (announce) {
    showSpeech(life.controlEnabled ? '好，我会按白名单和确认来操作。' : '好，电脑控制已关闭。', 3000);
  }
}

async function applyAutoStart(value) {
  const want = Boolean(value);
  try {
    const result = await window.pet.setAutoStart(want);
    if (!result || !result.ok) {
      elements.autoStart.checked = !want;
      elements.settingsMessage.textContent = result?.error || '设置开机自启失败。';
      elements.settingsMessage.classList.add('error');
      return false;
    }
    life.autoStart = Boolean(result.enabled);
    elements.autoStart.checked = life.autoStart;
    saveLife();
    elements.settingsMessage.textContent = life.autoStart ? '已开启开机自启。' : '已关闭开机自启。';
    elements.settingsMessage.classList.remove('error');
    return true;
  } catch {
    elements.autoStart.checked = !want;
    elements.settingsMessage.textContent = '设置开机自启失败。';
    elements.settingsMessage.classList.add('error');
    return false;
  }
}

function describeControlAction(action) {
  if (action.type === 'request') return action.detail;
  if (action.type === 'open_url') return `网址：${action.args.url}`;
  if (action.type === 'open_app') return '只会打开白名单里的应用。';
  if (action.type === 'lock') return '会立即锁定当前 Windows 账户，需要密码解锁。';
  if (action.type === 'screenshot') return '会把当前主屏保存到本地，不会上传。';
  return action.label || '执行这个动作';
}

function resolveControlConfirm(result) {
  if (!pendingControlAction || !controlConfirmResolver) return;
  const resolve = controlConfirmResolver;
  pendingControlAction = null;
  controlConfirmResolver = null;
  elements.controlConfirm.classList.add('is-hidden');
  resolve(Boolean(result));
}

function cancelControlConfirm() {
  if (!pendingControlAction) return;
  resolveControlConfirm(false);
}

function confirmControlAction(action) {
  cancelControlConfirm();
  pendingControlAction = action;
  elements.controlConfirmTitle.textContent = action.label || '操作电脑';
  elements.controlConfirmDetail.textContent = describeControlAction(action);
  elements.controlConfirm.classList.remove('is-hidden');
  return new Promise((resolve) => {
    controlConfirmResolver = resolve;
  });
}

// Both entry points share the same short-lived clarification and executor.
const requestSession = window.PetRequests.createSession({
  parseAction: parseLocalAction, number: parseChineseNumber
});

async function executeStep(action) {
  const { type, args } = action;
  if (type === 'reminder') {
    const payload = { dueAt: Date.now() + args.ms, text: args.text };
    if (action.timer) payload.kind = 'timer';
    const result = await window.pet.addReminder(payload);
    if (!result?.ok || !result.reminder) return { ok: false, message: result?.error || '提醒没设成。' };
    requestSession.noteReminder(result.reminder);
    if (action.timer) return { ok: true, message: action.label + '已开始。' };
    return { ok: true, message: '已设好提醒，' + formatTaskDue(result.reminder.dueAt) + ' 提醒你「' + result.reminder.text + '」。' };
  }
  if (type === 'task_add') {
    if (args.text.length > 120) return { ok: false, message: '待办超过 120 字，请缩短一点。' };
    const task = addTask(args.text);
    requestSession.noteTask(task);
    return { ok: Boolean(task), message: task ? '已记下待办「' + taskDisplay(task) + '」。' : '待办没记上。' };
  }
  if (type === 'focus_start') {
    if (focusEndsAt) return { ok: false, message: '已有专注计时在运行，没重开。' };
    startFocus(args.minutes);
    if (!(focusEndsAt > Date.now())) return { ok: false, message: '没能确认专注计时已启动。' };
    requestSession.noteFocus(focusEndsAt);
    return { ok: true, message: '专注计时已开始，共 ' + args.minutes + ' 分钟。' };
  }
  const opening = type === 'open_app' || type === 'open_custom_app';
  if (opening) requestSession.noteApp(null);
  if (!life.controlEnabled) return { ok: false, message: '请先在设置里打开“允许操作电脑”。' };
  if (action.confirm && !(await confirmControlAction(action))) return { ok: false, message: '已取消操作。' };
  if (!life.controlEnabled) return { ok: false, message: '电脑控制已关闭。' };
  await window.pet.setControlEnabled(true);
  const result = await window.pet.runControlAction({ type, args: { ...args } });
  if (!result?.ok) return { ok: false, message: result?.error || '未能确认「' + action.label + '」的执行结果。' };
  if ((type === 'open_app' || type === 'open_custom_app' || type === 'volume') && result.verified !== true) {
    return { ok: false, message: '未能确认「' + action.label + '」的执行结果。' };
  }
  if (result.verified === false) return { ok: true, verified: false, message: result.message + '，未确认实际效果。' };
  if (opening && result.verified === true) requestSession.noteApp(action);
  return { ok: true, message: result.message || '已收到操作回执。' };
}

async function cancelSelectedReminders(plan) {
  const selection = window.PetRequests.selectReminders(plan, await window.pet.listReminders());
  if (selection.reply) return { ok: false, message: selection.reply };
  const items = selection.items;
  const detail = plan.all ? '取消全部 ' + items.length + ' 个尚未触发的提醒'
    : formatTaskDue(items[0].dueAt) + ' 「' + items[0].text + '」';
  const title = !plan.all && items[0].kind === 'timer' ? '取消这个倒计时吗？' : '确认取消提醒？';
  if (!await confirmControlAction({ type: 'request', label: title, detail })) {
    return { ok: true, message: !plan.all && items[0].kind === 'timer' ? '倒计时继续。' : '已保留原提醒。' };
  }
  let done = 0;
  for (const item of items) {
    const result = await window.pet.cancelReminder(item.id, item.dueAt);
    if (result?.ok) done++;
  }
  return { ok: done === items.length, message: '已取消 ' + done + ' 个提醒。' +
    (done === items.length ? '' : '其余提醒已到期或取消失败。') };
}

async function changeSelectedReminder(plan) {
  const selection = window.PetRequests.selectReminders(plan, await window.pet.listReminders());
  if (selection.reply) return { ok: false, message: selection.reply };
  const item = selection.items[0];
  if (life.tasks?.some(task => task.reminderId === item.id)) {
    return { ok: false, message: '这条提醒属于日程，请直接修改对应日程的时间。' };
  }
  const dueAt = (plan.change.offset ? item.dueAt : Date.now()) + plan.change.ms;
  const result = await window.pet.rescheduleReminder({ id: item.id, expectedDueAt: item.dueAt, dueAt });
  if (!result?.ok || result.reminder?.id !== item.id || result.reminder.dueAt !== dueAt) {
    return { ok: false, message: result?.error || '没能确认提醒的新时间。' };
  }
  requestSession.noteReminder(result.reminder);
  return { ok: true, message: '「' + result.reminder.text + '」已改到' + formatTaskDue(dueAt) + '提醒。' };
}

async function handleReport(plan) {
  let file = plan.file;
  let lookup = plan.lookup;
  let warning = '';
  if (!file) {
    const { query, day, contains, pick, scope } = plan;
    const result = await window.pet.findReports({ query, day, contains, pick, scope });
    if (!result?.ok) return { ok: false, message: result?.error || '没能读取文档目录。' };
    lookup = { query, day, contains, scope: result.scope, chosen: Boolean(pick || plan.chosen) };
    const files = result.files;
    if (result.partial) warning = '部分文件未能检查，结果可能不完整。';
    if (!files.length) {
      requestSession.noteFiles([], plan.summary, plan.follow, lookup);
      return { ok: false, message: warning + '在' + (lookup.chosen ? '所选文件夹' : '“文档\\鲸小深”') +
        '没找到匹配项。只查本层 TXT、MD 和 DOCX。可以说“换个文件夹找”。' };
    }
    if (files.length > 1 || result.partial) {
      requestSession.noteFiles(files, plan.summary, plan.follow, lookup);
      const lines = files.map((f,i) => (i+1) + '. ' + f.name + '（' + formatTaskDue(f.mtimeMs) + '）' + (f.excerpt ? '\n   ' + f.excerpt : ''));
      return { ok: true, message: warning + '请选一份，例如“' + (files.length > 1 ? '第二份' : '第一份') + '”，也可以补充正文线索。\n' + lines.join('\n') };
    }
    file = files[0];
  }
  if (plan.reveal) {
    const result = await window.pet.revealReport(file);
    if (result?.ok) requestSession.noteSelection(file, lookup, plan.selection);
    return { ok: Boolean(result?.ok), message: result?.ok ? '已请求资源管理器选中「' + file.name + '」。' : (result?.error || '没能定位这份资料。') };
  }
  let message;
  if (!plan.summary) {
    message = '找到「' + file.name + '」，' + formatTaskDue(file.mtimeMs) + '修改。' +
      (file.excerpt ? '\n' + file.excerpt + '\n' : '') + (plan.follow ? '' : '可以说“总结一下”或“打开所在文件夹”。');
  } else {
    const result = await window.pet.summarizeReport(file);
    if (!result?.ok) return { ok: false, message: (result?.error || '没能完成总结。') + (plan.follow ? '后续提醒未设置。' : '') };
    message = '「' + file.name + '」\n' + result.content;
    if (result.incomplete && plan.follow) return { ok: false, message: message + '\n总结未完成，后续提醒未设置。' };
  }
  requestSession.noteSelection(file, lookup, plan.selection);
  if (!plan.follow) return { ok: true, message };
  const next = await window.PetRequests.runSteps([plan.follow], executeStep);
  return { ok: next.ok, message: message + '\n' + next.message };
}

async function confirmDocumentSearch(proposal, source) {
  const dates = { today: '今天', yesterday: '昨天', week: '本周', last_week: '上周', month: '本月', last_month: '上个月', recent: '最近七天' };
  const { query, contains, day, summary } = proposal;
  const details = ['范围为“文档\\鲸小深”本层', dates[day] && dates[day] + '修改',
    query && '关键词「' + query + '」', contains && '正文含「' + contains + '」', summary && '找到后总结'].filter(Boolean);
  const accepted = await confirmControlAction({ type: 'request', label: '按这些线索查找文档吗？', detail: details.join('，') });
  const plan = accepted ? { report: true, query, day, contains, summary } : { report: true, reply: '好，没有查找。' };
  await handleRequest(plan, source);
}

async function handleRecentRequest(plan) {
  const state = plan.inspect;
  if (state.kind === 'focus') {
    const remaining = focusEndsAt - Date.now();
    if (remaining <= 0 || state.until !== focusEndsAt) {
      requestSession.noteFocus(0);
      return { ok: false, message: '刚才的专注计时已结束或改变。' };
    }
    if (plan.minutes) {
      if (remaining + plan.minutes * 60000 > 120 * 60000) {
        return { ok: false, message: '延长后剩余专注时间会超过 120 分钟，计时没改。' };
      }
      focusEndsAt += plan.minutes * 60000;
      tickFocus();
    }
    requestSession.noteFocus(focusEndsAt);
    const minutes = Math.ceil((focusEndsAt - Date.now()) / 60000);
    return { ok: true, message: (plan.minutes ? '已延长 ' + plan.minutes + ' 分钟。' : '') + '专注还剩 ' + minutes + ' 分钟。' };
  }
  const task = life.tasks.find(item => item.id === state.id);
  const matches = () => task && life.tasks.includes(task) && !task.done && task.text === state.text &&
    task.dueAt === state.dueAt && Date.now() < state.until;
  if (!matches()) {
    requestSession.noteTask(null);
    return { ok: false, message: '刚才的待办已完成、变更或移除，其他待办没动。' };
  }
  if (!plan.complete) return { ok: true, message: '刚才记下的待办是「' + taskDisplay(task) + '」。' };
  if (task.reminderId && !await confirmControlAction({ type: 'request', label: '完成待办并取消对应提醒吗？', detail: taskDisplay(task) })) {
    return { ok: true, message: '已保留待办和提醒。' };
  }
  if (!matches()) return { ok: false, message: '待办已变更或过期，这次没动。' };
  task.done = true;
  life.totalDone = (life.totalDone || 0) + 1;
  requestSession.noteTask(null);
  await clearTaskReminder(task);
  saveLife();
  renderTasks();
  return { ok: true, message: '已完成待办「' + task.text + '」。' };
}

async function handleCountdown(cancel) {
  const now = Date.now();
  const timers = (await window.pet.listReminders()).filter(r => r.kind === 'timer' && !r.fired && r.dueAt > now)
    .sort((a, b) => a.dueAt - b.dueAt);
  if (!timers.length) return { ok: true, message: '现在没有进行中的倒计时。' };
  const remaining = item => {
    const seconds = Math.ceil((item.dueAt - now) / 1000);
    const mins = Math.floor(seconds / 60);
    return (mins ? mins + '分' : '') + (seconds % 60 ? (seconds % 60) + '秒' : '钟');
  };
  if (!cancel) {
    return { ok: true, message: timers.length === 1 ? '倒计时还剩 ' + remaining(timers[0]) + '。'
      : '有 ' + timers.length + ' 个倒计时，最近一个还剩 ' + remaining(timers[0]) + '。' };
  }
  if (timers.length > 1 && cancel !== 'soonest') {
    return { ok: false, message: '有 ' + timers.length + ' 个倒计时，最短的还剩 ' + remaining(timers[0]) + '。可以说“取消最先到期的倒计时”。' };
  }
  const { id, dueAt } = timers[0];
  return cancelSelectedReminders({ target: { id, dueAt } });
}

async function runRequest(plan) {
  if (plan.timerStatus || plan.timerCancel) return handleCountdown(plan.timerCancel);
  if (plan.reply) return { ok: true, message: plan.reply };
  if (plan.report) return handleReport(plan);
  if (plan.inspect) return handleRecentRequest(plan);
  if (plan.inspectReminder) {
    const selection = window.PetRequests.selectReminders(plan, await window.pet.listReminders());
    if (selection.reply) {
      requestSession.noteReminder(null);
      return { ok: false, message: selection.reply };
    }
    const item = selection.items[0];
    return { ok: true, message: '刚才的提醒是' + formatTaskDue(item.dueAt) + '「' + item.text + '」。' };
  }
  if (plan.change) return changeSelectedReminder(plan);
  if (typeof plan.cancel === 'string') return cancelSelectedReminders(plan);
  const result = await window.PetRequests.runSteps(plan.actions, executeStep);
  const [first, next] = plan.actions;
  if (!result.ok && result.failedStep === first && plan.actions.length === 2 &&
      ['open_app', 'open_custom_app'].includes(first.type) && next.type === 'reminder') {
    const instruction = next.timer ? '倒计时没启动，可说“只设倒计时”。'
      : '没设「' + next.args.text.slice(0, 40) + '」提醒，可说“只设提醒”。';
    result.message = result.message.replace(/后续操作未执行。$/, '') + instruction;
    requestSession.offerReminder(next);
  }
  const reminders = plan.actions.filter(step => step.type === 'reminder');
  if (reminders.length && (!result.ok || plan.actions.at(-1)?.type !== 'reminder' || reminders.length > 1)) requestSession.noteReminder(null);
  return result;
}

async function confirmProposal(commands) {
  const actions = requestSession.proposal(commands);
  if (!actions) return '这份操作计划里有我无法确认的步骤，没执行。请换个说法。';
  const detail = actions.map((action, i) => (i + 1) + '. ' + action.label).join('　');
  const allowed = await confirmControlAction({ type: 'request', label: '按这个顺序做吗？', detail });
  if (!allowed) return '好，没执行。';
  return (await runRequest({ actions })).message;
}

async function handleRequest(plan, source) {
  const quick = source === 'quick';
  setBusy(true);
  if (quick) setQuickBusy(true);
  let result;
  try {
    result = await runRequest(plan);
  } catch {
    result = { ok: false, message: '没能确认执行结果，请检查一下。' };
  } finally {
    setBusy(false);
    if (quick) setQuickBusy(false);
  }
  // Document results stay out of later cloud chat context and voice services.
  addMessage('assistant', result.message, { record: !plan.report });
  const preview = plan.report && result.message.length > 110 ? '内容较长，请展开聊天查看。' : result.message;
  if (quick) setQuickStatus(preview, result.ok ? '' : 'error');
  showSpeech(preview, 4800);
  if (speakReplies && !plan.report) speakReply(result.message);
}

function scrollToLatest() {
  requestAnimationFrame(() => {
    elements.messages.scrollTop = elements.messages.scrollHeight;
  });
}

function addMessage(role, content, options = {}) {
  const { record = true } = options;
  const message = document.createElement('article');
  message.className = `message ${role}`;

  const bubble = document.createElement('div');
  bubble.className = 'message-bubble';
  bubble.textContent = content;

  const time = document.createElement('span');
  time.className = 'message-time';
  time.textContent = role === 'user' ? `你 · ${formatTime()}` : `鲸小深 · ${formatTime()}`;

  message.append(bubble, time);
  elements.messages.appendChild(message);
  if (record) conversation.push({ role, content });
  scrollToLatest();
  return message;
}

function showTyping() {
  removeTyping();
  startThinking();
  typingElement = document.createElement('article');
  typingElement.className = 'message assistant';
  const bubble = document.createElement('div');
  bubble.className = 'message-bubble';
  const dots = document.createElement('div');
  dots.className = 'typing-dots';
  for (let index = 0; index < 3; index += 1) dots.appendChild(document.createElement('i'));
  bubble.appendChild(dots);
  typingElement.appendChild(bubble);
  elements.messages.appendChild(typingElement);
  scrollToLatest();
}

function removeTyping() {
  stopThinking();
  if (typingElement) typingElement.remove();
  typingElement = null;
}

function showSpeech(text, duration) {
  if (!text) return;
  clearTimeout(speechTimer);
  hideScheduleActions();
  const value = String(text);
  const isLong = value.length > 160;
  speechPersistent = isLong;
  const ms = isLong ? 0 : (duration || Math.min(9000, Math.max(3000, 700 + value.length * 120)));
  elements.speechText.textContent = value;
  if (elements.speechText) {
    elements.speechText.scrollTop = 0;
  }
  elements.speechBubble.classList.remove('hidden');
  if (ms > 0) {
    speechTimer = setTimeout(() => elements.speechBubble.classList.add('hidden'), ms);
  }
}

function showIdleSpeech(text, duration) {
  if (isQuietTime()) return;
  if (speechPersistent) return;
  showSpeech(text, duration);
}

function hideSpeechBubble() {
  elements.speechBubble.classList.add('hidden');
  speechPersistent = false;
  hideScheduleActions();
}

function hideScheduleActions() {
  if (elements.scheduleActions) elements.scheduleActions.classList.add('is-hidden');
  if (elements.skillActions) elements.skillActions.classList.add('is-hidden');
  activeSkillProposal = null;
  activeScheduleReminder = null;
}

const MEMORY_KIND_LABELS = {
  core: '核心',
  person: '人物',
  routine: '作息',
  preference: '喜好',
  episode: '经历',
  fact: '事实',
  insight: '认识'
};

// 低饱和珍珠色系：高级感来自克制，类别只做淡淡的色温区分
const MEMORY_KIND_COLORS = {
  core: '#d8c49a',
  person: '#c9a7b4',
  routine: '#9db8a6',
  preference: '#93a9c4',
  episode: '#a79fc0',
  fact: '#a8bcc4',
  insight: '#f0e6cc'
};

/* 神经元记忆 3D 可视化：手写透视投影 + 力导向布局，无第三方库
   （CSP 不允许 CDN，Three.js 也没必要）。拖动旋转、滚轮缩放、
   点击看突触、搜索定位、类别筛选。只在设置面板可见时跑动画帧，
   面板一关就停，不占待机资源。 */
const memoryGraph3d = {
  nodes: new Map(),
  edges: [],
  yaw: 0.6,
  pitch: 0.32,
  distance: 356,
  targetYaw: null,
  targetPitch: null,
  selectedId: null,
  hoverId: null,
  hiddenKinds: new Set(),
  searchText: '',
  raf: 0,
  heat: 0,
  lastInteract: 0,
  dragging: false,
  dragMoved: false,
  lastX: 0,
  lastY: 0,
  yawVel: 0,
  pitchVel: 0,
  stars: null,
  glowSprites: new Map()
};

function memoryGlowSprite(color) {
  let sprite = memoryGraph3d.glowSprites.get(color);
  if (sprite) return sprite;
  sprite = document.createElement('canvas');
  sprite.width = 96;
  sprite.height = 96;
  const ctx = sprite.getContext('2d');
  const gradient = ctx.createRadialGradient(48, 48, 2, 48, 48, 48);
  gradient.addColorStop(0, color);
  gradient.addColorStop(0.22, `${color}66`);
  gradient.addColorStop(0.55, `${color}18`);
  gradient.addColorStop(1, `${color}00`);
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 96, 96);
  memoryGraph3d.glowSprites.set(color, sprite);
  return sprite;
}

// 把最新记忆同步进 3D 场景：已有神经元保留位置，新来的长在邻居旁
function syncMemoryGraph() {
  const neurons = memoryState.neurons || [];
  const synapses = memoryState.synapses || [];
  const graph = memoryGraph3d;
  const seen = new Set();
  neurons.forEach((neuron, index) => {
    seen.add(neuron.id);
    let node = graph.nodes.get(neuron.id);
    if (!node) {
      // Fibonacci 球面初始位置，节点多了也不会叠在一起
      const t = neurons.length <= 1 ? 0.5 : index / (neurons.length - 1);
      const inclination = Math.acos(1 - 2 * t);
      const azimuth = index * 2.399963;
      const radius = Math.min(124, 40 + Math.sqrt(neurons.length) * 9);
      node = {
        id: neuron.id,
        x: radius * Math.sin(inclination) * Math.cos(azimuth),
        y: radius * Math.cos(inclination) * 0.82,
        z: radius * Math.sin(inclination) * Math.sin(azimuth),
        vx: 0, vy: 0, vz: 0,
        sx: 0, sy: 0, depth: 0, screenRadius: 6, phase: Math.random() * 6.28,
        neighbors: new Set()
      };
      graph.nodes.set(neuron.id, node);
    }
    node.text = neuron.text;
    node.kind = neuron.kind;
    node.strength = neuron.strength;
    node.source = neuron.source;
    node.connections = neuron.connections;
    node.neighbors = new Set();
  });
  for (const id of [...graph.nodes.keys()]) {
    if (!seen.has(id)) graph.nodes.delete(id);
  }
  if (graph.selectedId && !graph.nodes.has(graph.selectedId)) {
    graph.selectedId = null;
    updateMemoryDetail();
  }
  graph.edges = [];
  for (const synapse of synapses) {
    const a = graph.nodes.get(synapse.a);
    const b = graph.nodes.get(synapse.b);
    if (!a || !b) continue;
    const seed = [...`${synapse.a}|${synapse.b}`].reduce((sum, ch) => sum + ch.charCodeAt(0), 0);
    graph.edges.push({
      a, b, weight: synapse.weight,
      bow: (seed % 2 === 0 ? 1 : -1) * (0.1 + (seed % 13) / 90),
      phase: (seed % 97) / 97
    });
    a.neighbors.add(b.id);
    b.neighbors.add(a.id);
  }
  graph.heat = Math.max(graph.heat, 0.55);
  renderMemoryLegend();
  startMemoryGraphLoop();
}

function renderMemoryLegend() {
  if (!elements.memoryLegend) return;
  const counts = new Map();
  for (const node of memoryGraph3d.nodes.values()) {
    counts.set(node.kind, (counts.get(node.kind) || 0) + 1);
  }
  elements.memoryLegend.replaceChildren();
  for (const [kind, count] of counts) {
    const chip = document.createElement('button');
    chip.type = 'button';
    chip.className = `memory-chip${memoryGraph3d.hiddenKinds.has(kind) ? ' off' : ''}`;
    const dot = document.createElement('i');
    dot.style.background = MEMORY_KIND_COLORS[kind] || MEMORY_KIND_COLORS.fact;
    chip.append(dot, document.createTextNode(`${MEMORY_KIND_LABELS[kind] || '事实'} ${count}`));
    chip.title = '点击显示/隐藏这一类';
    chip.addEventListener('click', () => {
      if (memoryGraph3d.hiddenKinds.has(kind)) memoryGraph3d.hiddenKinds.delete(kind);
      else memoryGraph3d.hiddenKinds.add(kind);
      chip.classList.toggle('off');
      memoryGraph3d.lastInteract = Date.now();
    });
    elements.memoryLegend.appendChild(chip);
  }
}

function stepMemorySimulation() {
  const graph = memoryGraph3d;
  if (graph.heat < 0.02) return;
  const nodes = [...graph.nodes.values()];
  const heat = graph.heat;
  // 斥力：300 个节点两两算也只要四万多对，热的时候跑几秒就冷下来
  for (let i = 0; i < nodes.length; i += 1) {
    const a = nodes[i];
    for (let j = i + 1; j < nodes.length; j += 1) {
      const b = nodes[j];
      let dx = a.x - b.x;
      let dy = a.y - b.y;
      let dz = a.z - b.z;
      let distSq = dx * dx + dy * dy + dz * dz;
      if (distSq > 48400) continue;
      if (distSq < 1) { dx = Math.random() - 0.5; dy = Math.random() - 0.5; dz = Math.random() - 0.5; distSq = 1; }
      const force = Math.min(1700 / distSq, 1.8) * heat;
      const dist = Math.sqrt(distSq);
      const fx = (dx / dist) * force;
      const fy = (dy / dist) * force;
      const fz = (dz / dist) * force;
      a.vx += fx; a.vy += fy; a.vz += fz;
      b.vx -= fx; b.vy -= fy; b.vz -= fz;
    }
  }
  // 突触弹簧：越强拉得越近；抑制突触（负权重）轻轻推开
  for (const edge of graph.edges) {
    const { a, b, weight } = edge;
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    const dz = b.z - a.z;
    const dist = Math.max(1, Math.hypot(dx, dy, dz));
    const rest = weight < 0 ? 96 : 52 - Math.abs(weight) * 20;
    const force = (dist - rest) * (weight < 0 ? 0.004 : 0.012 + Math.abs(weight) * 0.03) * heat;
    const fx = (dx / dist) * force;
    const fy = (dy / dist) * force;
    const fz = (dz / dist) * force;
    a.vx += fx; a.vy += fy; a.vz += fz;
    b.vx -= fx; b.vy -= fy; b.vz -= fz;
  }
  for (const node of nodes) {
    node.vx += -node.x * 0.011 * heat;
    node.vy += -node.y * 0.013 * heat;
    node.vz += -node.z * 0.011 * heat;
    node.vx *= 0.82; node.vy *= 0.82; node.vz *= 0.82;
    node.x += clamp(node.vx, -6, 6);
    node.y += clamp(node.vy, -6, 6);
    node.z += clamp(node.vz, -6, 6);
  }
  if (nodes.length) {
    let cx = 0; let cy = 0; let cz = 0;
    for (const node of nodes) { cx += node.x; cy += node.y; cz += node.z; }
    cx /= nodes.length; cy /= nodes.length; cz /= nodes.length;
    for (const node of nodes) { node.x -= cx * 0.4; node.y -= cy * 0.4; node.z -= cz * 0.4; }
  }
  graph.heat *= 0.986;
}

function projectMemoryNodes(width, height) {
  const graph = memoryGraph3d;
  const cosYaw = Math.cos(graph.yaw);
  const sinYaw = Math.sin(graph.yaw);
  const cosPitch = Math.cos(graph.pitch);
  const sinPitch = Math.sin(graph.pitch);
  const fit = Math.min(width, height) / 318;
  for (const node of graph.nodes.values()) {
    const x1 = node.x * cosYaw - node.z * sinYaw;
    const z1 = node.x * sinYaw + node.z * cosYaw;
    const y2 = node.y * cosPitch - z1 * sinPitch;
    const z2 = node.y * sinPitch + z1 * cosPitch;
    const persp = graph.distance / Math.max(60, graph.distance + z2);
    node.sx = width / 2 + x1 * persp * fit;
    node.sy = height / 2 + y2 * persp * fit;
    node.depth = z2;
    node.persp = persp;
    node.screenRadius = (2.1 + node.strength * 4.4) * persp * Math.max(0.85, fit);
  }
}

function memoryStars() {
  if (memoryGraph3d.stars) return memoryGraph3d.stars;
  const stars = [];
  for (let i = 0; i < 72; i += 1) {
    const t = (i + 0.5) / 72;
    const inclination = Math.acos(1 - 2 * t);
    const azimuth = i * 2.399963 + 1.7;
    const radius = 430 + ((i * 53) % 260);
    stars.push({
      x: radius * Math.sin(inclination) * Math.cos(azimuth),
      y: radius * Math.cos(inclination),
      z: radius * Math.sin(inclination) * Math.sin(azimuth),
      size: 0.4 + ((i * 29) % 10) / 14,
      twinkle: (i * 37) % 628 / 100
    });
  }
  memoryGraph3d.stars = stars;
  return stars;
}

function drawMemoryGraph3d(now) {
  const canvas = elements.memoryGraph;
  if (!canvas) return;
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  const width = canvas.clientWidth;
  const height = canvas.clientHeight;
  if (!width || !height) return;
  if (canvas.width !== Math.round(width * dpr) || canvas.height !== Math.round(height * dpr)) {
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
  }
  const ctx = canvas.getContext('2d');
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, width, height);
  const graph = memoryGraph3d;
  const nodes = [...graph.nodes.values()];
  if (!nodes.length) {
    ctx.font = '300 12px "PingFang SC", "Microsoft YaHei", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = 'rgba(214, 226, 236, 0.55)';
    ctx.fillText('还 没有 记 忆', width / 2, height / 2 - 8);
    ctx.font = '300 11px "PingFang SC", "Microsoft YaHei", sans-serif';
    ctx.fillStyle = 'rgba(214, 226, 236, 0.34)';
    ctx.fillText('记住第一条后，这里会长出神经元', width / 2, height / 2 + 14);
    return;
  }
  projectMemoryNodes(width, height);
  const selected = graph.selectedId ? graph.nodes.get(graph.selectedId) : null;
  const searching = graph.searchText.length > 0;
  const matches = searching
    ? new Set(nodes.filter((node) => node.text.includes(graph.searchText)).map((node) => node.id))
    : null;
  const visible = (node) => !graph.hiddenKinds.has(node.kind);
  const dimmed = (node) => {
    if (selected && node.id !== selected.id && !selected.neighbors.has(node.id)) return true;
    if (searching && !matches.has(node.id)) return true;
    return false;
  };
  const depthAlpha = (depth) => clamp(1.08 - (depth + 130) / 230, 0.16, 1);

  // 中央一层极淡的光，像展厅里打在展品上的那束
  const halo = ctx.createRadialGradient(
    width / 2, height / 2, 0, width / 2, height / 2, Math.min(width, height) * 0.72
  );
  halo.addColorStop(0, 'rgba(148, 178, 205, 0.075)');
  halo.addColorStop(0.55, 'rgba(148, 178, 205, 0.025)');
  halo.addColorStop(1, 'rgba(148, 178, 205, 0)');
  ctx.fillStyle = halo;
  ctx.fillRect(0, 0, width, height);

  // 背景微尘：很少、很淡，只给纵深，不抢戏
  const cosYaw = Math.cos(graph.yaw);
  const sinYaw = Math.sin(graph.yaw);
  const cosPitch = Math.cos(graph.pitch);
  const sinPitch = Math.sin(graph.pitch);
  const fit = Math.min(width, height) / 318;
  for (const star of memoryStars()) {
    const x1 = star.x * cosYaw - star.z * sinYaw;
    const z1 = star.x * sinYaw + star.z * cosYaw;
    const y2 = star.y * cosPitch - z1 * sinPitch;
    const z2 = star.y * sinPitch + z1 * cosPitch;
    if (z2 > 120) continue;
    const persp = graph.distance / (graph.distance + z2 + 320);
    const sx = width / 2 + x1 * persp * fit;
    const sy = height / 2 + y2 * persp * fit;
    if (sx < -4 || sx > width + 4 || sy < -4 || sy > height + 4) continue;
    ctx.globalAlpha = 0.13 * clamp(1 - (z2 + 500) / 900, 0.1, 1);
    ctx.fillStyle = '#d7e4ee';
    ctx.beginPath();
    ctx.arc(sx, sy, star.size, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  // 突触：发丝直细线，银蓝低透明；选中时相关线转香槟色
  const edges = graph.edges
    .filter((edge) => visible(edge.a) && visible(edge.b))
    .sort((p, q) => (q.a.depth + q.b.depth) - (p.a.depth + p.b.depth));
  for (const edge of edges) {
    const touchesSelected = selected && (edge.a.id === selected.id || edge.b.id === selected.id);
    let alpha = (0.05 + Math.abs(edge.weight) * 0.24) * depthAlpha((edge.a.depth + edge.b.depth) / 2);
    if (touchesSelected) alpha = Math.max(alpha, 0.55);
    else if (selected) alpha *= 0.3;
    if (searching && !matches.has(edge.a.id) && !matches.has(edge.b.id)) alpha *= 0.3;
    ctx.beginPath();
    ctx.setLineDash(edge.weight < 0 ? [2, 4] : []);
    ctx.strokeStyle = edge.weight < 0
      ? `rgba(196, 138, 128, ${Math.min(0.5, alpha + 0.12)})`
      : touchesSelected
        ? `rgba(216, 196, 154, ${alpha})`
        : `rgba(178, 202, 222, ${alpha})`;
    ctx.lineWidth = touchesSelected ? 0.9 : 0.55 + Math.abs(edge.weight) * 0.55;
    ctx.moveTo(edge.a.sx, edge.a.sy);
    ctx.lineTo(edge.b.sx, edge.b.sy);
    ctx.stroke();
  }
  ctx.setLineDash([]);

  // 神经元：小珍珠——低饱和实心、细描边、白亮核；光晕只给选中/悬停
  const sorted = nodes.filter(visible).sort((p, q) => q.depth - p.depth);
  const labelBudget = [];
  for (const node of sorted) {
    const color = MEMORY_KIND_COLORS[node.kind] || MEMORY_KIND_COLORS.fact;
    const radius = node.screenRadius;
    let alpha = (0.5 + node.strength * 0.5) * depthAlpha(node.depth);
    if (dimmed(node)) alpha *= 0.36;
    const isFocus = node.id === graph.selectedId || node.id === graph.hoverId;
    if (isFocus) {
      const glowSize = radius * 9;
      ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = 0.5;
      ctx.drawImage(memoryGlowSprite(color), node.sx - glowSize / 2, node.sy - glowSize / 2, glowSize, glowSize);
      ctx.globalCompositeOperation = 'source-over';
      ctx.globalAlpha = 1;
    }
    ctx.globalAlpha = alpha;
    ctx.beginPath();
    ctx.fillStyle = color;
    ctx.arc(node.sx, node.sy, radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.strokeStyle = 'rgba(240, 246, 250, 0.38)';
    ctx.lineWidth = 0.6;
    ctx.arc(node.sx, node.sy, radius, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.fillStyle = 'rgba(255, 255, 255, 0.95)';
    ctx.arc(node.sx - radius * 0.18, node.sy - radius * 0.22, Math.max(0.7, radius * 0.26), 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
    if (node.source === 'auto' && !dimmed(node)) {
      ctx.beginPath();
      ctx.setLineDash([1.5, 3]);
      ctx.strokeStyle = 'rgba(226, 238, 246, 0.5)';
      ctx.lineWidth = 0.7;
      ctx.arc(node.sx, node.sy, radius + 3, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
    }
    if (node.id === graph.selectedId) {
      // 双细环加四向刻度，像仪器上的锁定框
      for (const ringRadius of [radius + 5, radius + 9]) {
        ctx.beginPath();
        ctx.strokeStyle = ringRadius === radius + 5
          ? 'rgba(216, 196, 154, 0.9)'
          : 'rgba(216, 196, 154, 0.35)';
        ctx.lineWidth = 0.8;
        ctx.arc(node.sx, node.sy, ringRadius, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.strokeStyle = 'rgba(216, 196, 154, 0.9)';
      ctx.lineWidth = 0.8;
      for (let i = 0; i < 4; i += 1) {
        const angle = i * Math.PI / 2 + Math.PI / 4;
        ctx.beginPath();
        ctx.moveTo(node.sx + Math.cos(angle) * (radius + 11), node.sy + Math.sin(angle) * (radius + 11));
        ctx.lineTo(node.sx + Math.cos(angle) * (radius + 15), node.sy + Math.sin(angle) * (radius + 15));
        ctx.stroke();
      }
    } else if (node.id === graph.hoverId) {
      ctx.beginPath();
      ctx.strokeStyle = 'rgba(240, 246, 250, 0.75)';
      ctx.lineWidth = 0.8;
      ctx.arc(node.sx, node.sy, radius + 5, 0, Math.PI * 2);
      ctx.stroke();
    }
    if (searching && matches.has(node.id)) {
      ctx.beginPath();
      ctx.strokeStyle = 'rgba(216, 196, 154, 0.95)';
      ctx.lineWidth = 0.9;
      ctx.arc(node.sx, node.sy, radius + 7, 0, Math.PI * 2);
      ctx.stroke();
    }
    if (!dimmed(node) && (isFocus || node.strength >= 0.85)) {
      labelBudget.push(node);
    }
  }

  // 标签：无托底、细字、字距拉开，只给最重要的几个
  labelBudget.sort((p, q) => q.strength - p.strength);
  ctx.font = '300 11px "PingFang SC", "Microsoft YaHei", sans-serif';
  try { ctx.letterSpacing = '1px'; } catch { /* older canvas */ }
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  for (const node of labelBudget.slice(0, 9)) {
    const label = node.text.length > 11 ? `${node.text.slice(0, 11)}…` : node.text;
    const textWidth = ctx.measureText(label).width;
    const lx = clamp(node.sx, textWidth / 2 + 10, width - textWidth / 2 - 10);
    const ly = node.sy + node.screenRadius + 14;
    if (ly > height - 8) continue;
    const alpha = 0.88 * depthAlpha(node.depth);
    ctx.fillStyle = `rgba(232, 240, 246, ${alpha})`;
    ctx.fillText(label, lx, ly);
  }
  try { ctx.letterSpacing = '0px'; } catch { /* ignore */ }
  ctx.textBaseline = 'alphabetic';
}

function memoryGraphFrame(now) {
  const graph = memoryGraph3d;
  if (!elements.settingsPanel || elements.settingsPanel.classList.contains('is-hidden')) {
    graph.raf = 0;
    return;
  }
  // 搜索定位：相机平滑转到目标神经元正面
  if (graph.targetYaw !== null) {
    let deltaYaw = graph.targetYaw - graph.yaw;
    while (deltaYaw > Math.PI) deltaYaw -= Math.PI * 2;
    while (deltaYaw < -Math.PI) deltaYaw += Math.PI * 2;
    graph.yaw += deltaYaw * 0.09;
    graph.pitch += (graph.targetPitch - graph.pitch) * 0.09;
    if (Math.abs(deltaYaw) < 0.01 && Math.abs(graph.targetPitch - graph.pitch) < 0.01) {
      graph.targetYaw = null;
      graph.targetPitch = null;
      graph.lastInteract = now;
    }
  } else if (!graph.dragging && (Math.abs(graph.yawVel) > 0.0004 || Math.abs(graph.pitchVel) > 0.0004)) {
    // 甩动惯性：松手后滑行衰减
    graph.yaw += graph.yawVel;
    graph.pitch = clamp(graph.pitch + graph.pitchVel, -1.35, 1.35);
    graph.yawVel *= 0.955;
    graph.pitchVel *= 0.955;
    graph.lastInteract = now;
  } else if (!graph.dragging && now - graph.lastInteract > 3500 &&
      !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    graph.yaw += 0.00065; // 闲置极慢转动，几乎察觉不到
  }
  stepMemorySimulation();
  drawMemoryGraph3d(now);
  graph.raf = requestAnimationFrame(memoryGraphFrame);
}

function startMemoryGraphLoop() {
  if (memoryGraph3d.raf) return;
  memoryGraph3d.lastInteract = Date.now();
  memoryGraph3d.raf = requestAnimationFrame(memoryGraphFrame);
}

function updateMemoryDetail() {
  if (!elements.memoryDetail) return;
  const node = memoryGraph3d.selectedId
    ? memoryGraph3d.nodes.get(memoryGraph3d.selectedId)
    : null;
  elements.memoryDetail.replaceChildren();
  if (!node) {
    elements.memoryDetail.textContent = '拖动旋转 · 滚轮缩放 · 点击神经元看它的突触';
    return;
  }
  const main = document.createElement('div');
  main.className = 'memory-detail-main';
  const title = document.createElement('div');
  title.textContent = node.text;
  const meta = document.createElement('small');
  meta.textContent = `${MEMORY_KIND_LABELS[node.kind] || '事实'} · ${node.source === 'auto' ? '自动记' : node.source === 'reflection' ? '反思整理' : '手动记'} · 强度 ${Math.round(node.strength * 100)}% · ${node.neighbors.size} 条突触`;
  main.append(title, meta);
  const remove = document.createElement('button');
  remove.type = 'button';
  remove.className = 'text-button';
  remove.textContent = '删除';
  remove.addEventListener('click', async () => {
    const result = await window.pet.removeMemory(node.id);
    if (result.ok) {
      memoryState = result;
      memoryGraph3d.selectedId = null;
      renderMemory();
    }
  });
  elements.memoryDetail.append(main, remove);
}

function selectMemoryNode(id, face = false) {
  const graph = memoryGraph3d;
  graph.selectedId = id;
  graph.lastInteract = Date.now();
  updateMemoryDetail();
  if (face && id) {
    const node = graph.nodes.get(id);
    if (node) {
      graph.targetYaw = Math.atan2(node.x, node.z);
      const z1 = Math.hypot(node.x, node.z);
      graph.targetPitch = clamp(Math.atan2(node.y, Math.max(20, z1)), -1.2, 1.2);
    }
  }
  startMemoryGraphLoop();
}

function memoryNodeAt(clientX, clientY) {
  const rect = elements.memoryGraph.getBoundingClientRect();
  const x = clientX - rect.left;
  const y = clientY - rect.top;
  let best = null;
  let bestScore = Infinity;
  for (const node of memoryGraph3d.nodes.values()) {
    if (memoryGraph3d.hiddenKinds.has(node.kind)) continue;
    const dist = Math.hypot(node.sx - x, node.sy - y);
    const reach = Math.max(12, node.screenRadius + 6);
    if (dist <= reach && dist - node.depth * 0.01 < bestScore) {
      best = node;
      bestScore = dist - node.depth * 0.01;
    }
  }
  return best;
}

function bindMemoryGraph() {
  const canvas = elements.memoryGraph;
  if (!canvas || canvas.dataset.bound) return;
  canvas.dataset.bound = '1';
  const graph = memoryGraph3d;
  canvas.addEventListener('pointerdown', (event) => {
    graph.dragging = true;
    graph.dragMoved = false;
    graph.lastX = event.clientX;
    graph.lastY = event.clientY;
    graph.targetYaw = null;
    graph.targetPitch = null;
    graph.yawVel = 0;
    graph.pitchVel = 0;
    graph.lastInteract = Date.now();
    canvas.setPointerCapture(event.pointerId);
  });
  canvas.addEventListener('pointermove', (event) => {
    if (graph.dragging) {
      const dx = event.clientX - graph.lastX;
      const dy = event.clientY - graph.lastY;
      if (Math.abs(dx) + Math.abs(dy) > 3) graph.dragMoved = true;
      graph.yaw += dx * 0.008;
      graph.pitch = clamp(graph.pitch + dy * 0.008, -1.35, 1.35);
      graph.yawVel = dx * 0.008;
      graph.pitchVel = dy * 0.008;
      graph.lastX = event.clientX;
      graph.lastY = event.clientY;
      graph.lastInteract = Date.now();
    } else {
      const node = memoryNodeAt(event.clientX, event.clientY);
      graph.hoverId = node ? node.id : null;
      canvas.style.cursor = node ? 'pointer' : 'grab';
    }
  });
  canvas.addEventListener('pointerup', (event) => {
    const wasDrag = graph.dragMoved;
    graph.dragging = false;
    graph.dragMoved = false;
    graph.lastInteract = Date.now();
    if (!wasDrag) {
      const node = memoryNodeAt(event.clientX, event.clientY);
      selectMemoryNode(node ? node.id : null);
    }
  });
  canvas.addEventListener('pointerleave', () => {
    graph.hoverId = null;
  });
  canvas.addEventListener('wheel', (event) => {
    event.preventDefault();
    graph.distance = clamp(graph.distance * Math.exp(event.deltaY * 0.0011), 175, 640);
    graph.lastInteract = Date.now();
  }, { passive: false });
  canvas.addEventListener('dblclick', () => {
    graph.yaw = 0.6;
    graph.pitch = 0.32;
    graph.distance = 302;
    selectMemoryNode(null);
  });
  if (elements.memorySearch) {
    elements.memorySearch.addEventListener('input', () => {
      graph.searchText = elements.memorySearch.value.trim();
      graph.lastInteract = Date.now();
      startMemoryGraphLoop();
    });
    elements.memorySearch.addEventListener('keydown', (event) => {
      if (event.key !== 'Enter' || event.isComposing) return;
      event.preventDefault();
      const text = elements.memorySearch.value.trim();
      if (!text) return;
      const match = [...graph.nodes.values()]
        .filter((node) => node.text.includes(text) && !graph.hiddenKinds.has(node.kind))
        .sort((p, q) => q.strength - p.strength)[0];
      if (match) selectMemoryNode(match.id, true);
    });
  }
  if (elements.memoryExpand) {
    elements.memoryExpand.addEventListener('click', () => {
      const expanded = elements.memoryGraphWrap.classList.toggle('expanded');
      elements.memoryExpand.textContent = expanded ? '收起' : '放大';
      graph.lastInteract = Date.now();
      startMemoryGraphLoop();
    });
  }
}

function renderMemory() {
  if (!elements.memoryList) return;
  const neurons = memoryState.neurons || [];
  const stats = memoryState.stats || { neurons: neurons.length, synapses: 0 };
  if (elements.memoryStats) {
    elements.memoryStats.textContent = neurons.length
      ? `${stats.neurons} 个神经元 · ${stats.synapses} 条突触 · 认识 ${stats.insightNeurons || 0} 条 · 自动记 ${stats.autoNeurons || 0} 条 · 今日提取 ${stats.extractionCallsToday || 0}/30 次`
      : '还没有记忆。可以说“记住：……”、在这里添加，或开启聊天自动记事。';
  }
  bindMemoryGraph();
  syncMemoryGraph();
  elements.memoryList.replaceChildren();
  for (const neuron of neurons) {
    const row = document.createElement('div');
    row.className = 'memory-item';
    const main = document.createElement('div');
    main.className = 'memory-main';
    const text = document.createElement('span');
    text.textContent = neuron.text;
    text.title = neuron.text;
    const meta = document.createElement('small');
    meta.className = 'memory-meta';
    meta.textContent = `${MEMORY_KIND_LABELS[neuron.kind] || '事实'} · ${neuron.source === 'auto' ? '自动记' : neuron.source === 'reflection' ? '反思整理' : '手动记'} · 强度 ${Math.round(neuron.strength * 100)}% · ${neuron.connections} 条突触`;
    const bar = document.createElement('div');
    bar.className = 'memory-strength';
    const fill = document.createElement('i');
    fill.style.width = `${Math.round(neuron.strength * 100)}%`;
    fill.style.background = MEMORY_KIND_COLORS[neuron.kind] || MEMORY_KIND_COLORS.fact;
    bar.appendChild(fill);
    main.append(text, meta, bar);
    main.title = '点击在 3D 图里定位这条记忆';
    main.style.cursor = 'pointer';
    main.addEventListener('click', () => selectMemoryNode(neuron.id, true));
    const remove = document.createElement('button');
    remove.type = 'button';
    remove.textContent = '删除';
    remove.addEventListener('click', async () => {
      const result = await window.pet.removeMemory(neuron.id);
      if (result.ok) {
        memoryState = result;
        renderMemory();
      }
    });
    row.append(main, remove);
    elements.memoryList.appendChild(row);
  }
}

async function loadMemory() {
  try {
    const result = await window.pet.getMemory();
    memoryState = Array.isArray(result)
      ? { facts: result, neurons: [], synapses: [], stats: { neurons: 0, synapses: 0 } }
      : result;
  } catch {
    memoryState = { facts: [], neurons: [], synapses: [], stats: { neurons: 0, synapses: 0 } };
  }
  renderMemory();
}

async function addMemoryFact(text) {
  const value = String(text || '').trim();
  if (!value) return { ok: false, error: '记忆内容为空。' };
  const result = await window.pet.addMemory(value);
  if (result.ok) {
    memoryState = result;
    renderMemory();
  }
  return result;
}

async function handleMemoryCommand(text) {
  const match = String(text || '').match(/^(?:记住|记住：|记住:|别忘了)[\s:：]*(.+)$/);
  if (!match) return '';
  const fact = match[1].trim();
  if (!fact) return '要记住什么？说“记住：……”就行。';
  const result = await addMemoryFact(fact);
  if (!result.ok) return result.error || '记忆失败。';
  return result.merged ? `这条我本来就记得，现在记得更牢了：${fact}` : `记住了：${fact}`;
}

const CN_NUMBERS = { 零: 0, 〇: 0, 一: 1, 二: 2, 两: 2, 三: 3, 四: 4, 五: 5, 六: 6, 七: 7, 八: 8, 九: 9, 十: 10 };

function parseChineseNumber(value) {
  const text = String(value || '').trim();
  if (/^\d+(?:\.\d+)?$/.test(text)) return Number(text);
  if (text === '半') return 0.5;
  if (text === '十') return 10;
  if (text.startsWith('十')) return 10 + (CN_NUMBERS[text[1]] || 0);
  if (text.includes('十')) {
    const [tens, ones] = text.split('十');
    return (CN_NUMBERS[tens] || 0) * 10 + (ones ? CN_NUMBERS[ones] || 0 : 0);
  }
  return CN_NUMBERS[text];
}

function playReminderChime() {
  try {
    const ctx = new AudioContext();
    const now = ctx.currentTime;
    [880, 1174].forEach((frequency, index) => {
      const oscillator = ctx.createOscillator();
      const gain = ctx.createGain();
      oscillator.frequency.value = frequency;
      gain.gain.setValueAtTime(0.0001, now + index * 0.18);
      gain.gain.exponentialRampToValueAtTime(0.15, now + index * 0.18 + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + index * 0.18 + 0.36);
      oscillator.connect(gain);
      gain.connect(ctx.destination);
      oscillator.start(now + index * 0.18);
      oscillator.stop(now + index * 0.18 + 0.4);
    });
    setTimeout(() => ctx.close().catch(() => {}), 1200);
  } catch {
    // Audio is optional
  }
}

function updateForegroundUI() {
  if (!elements.currentAppStatus) return;
  const foreground = appState.foreground || {};
  if (!foreground.app) {
    elements.currentAppStatus.textContent = '当前应用：—';
    return;
  }
  const title = foreground.title ? ` · ${foreground.title}` : '';
  elements.currentAppStatus.textContent = `当前应用：${foreground.app}${title}`;
}

function noteForeground(foreground) {
  const next = foreground || { app: '', title: '' };
  if (next.app !== lastForegroundApp) {
    lastForegroundApp = next.app;
    foregroundStartedAt = next.app ? Date.now() : 0;
  }
  appState.foreground = next;
  updateForegroundUI();
}

let perceptionSituation = null;
let lastReturnGreetAt = 0;
const MAX_DEFERRED_REMINDERS = 20;
let deferredReminders = [];

function deferReminder(type, reminder, text) {
  if (deferredReminders.length >= MAX_DEFERRED_REMINDERS) {
    deferredReminders.shift();
  }
  deferredReminders.push({ type, reminder, text, at: Date.now() });
}

function isQuietTime() {
  return Boolean(focusEndsAt || perceptionSituation?.quiet);
}

let reminderDrainTimer = null;
function flushDeferredReminders() {
  if (isQuietTime() || !deferredReminders.length || reminderDrainTimer) return;
  const item = deferredReminders.shift();
  if (item.type === 'schedule') displayScheduleReminder(item.reminder);
  else displayTimerReminder(item.text);
  reminderDrainTimer = setTimeout(() => {
    reminderDrainTimer = null;
    flushDeferredReminders();
  }, 10000);
}

function notePerception(situation) {
  perceptionSituation = situation || null;
  if (elements.perceptionStatus) {
    elements.perceptionStatus.textContent = !situation
      ? '她的感知：已关闭'
      : situation.away
        ? `她的感知：你离开了约 ${Math.max(1, situation.idleMinutes)} 分钟 · ${situation.timeBand}`
        : `她的感知：正在${situation.label}${situation.sessionMinutes >= 1 ? ` · 已持续 ${situation.sessionMinutes} 分钟` : ''} · ${situation.timeBand}${situation.quiet ? ' · 安静模式' : ''}`;
  }
  if (elements.perceptionPill) {
    if (!situation) {
      elements.perceptionPill.classList.add('is-hidden');
      elements.perceptionPill.textContent = '';
    } else {
      const pillText = situation.away
        ? `离开 ${Math.max(1, situation.idleMinutes)} 分钟`
        : `正在${situation.label}${situation.sessionMinutes >= 1 ? ` · ${situation.sessionMinutes} 分钟` : ''}${situation.quiet ? ' · 安静' : ''}`;
      elements.perceptionPill.textContent = pillText;
      elements.perceptionPill.title = situation.summary || pillText;
      elements.perceptionPill.classList.remove('is-hidden');
    }
  }
  if (situation?.returned && !sleeping && !document.hidden && !isPanelOpen()
    && Date.now() - lastReturnGreetAt > 30 * 60 * 1000) {
    lastReturnGreetAt = Date.now();
    showEmote('♪');
    showSpeech('回来啦。', 3600);
    // 挥手打招呼；播不了（比如正被拎着）就退回原来的蹦一下
    if (!playPetAnimation('wave')) bounce();
  }
  flushDeferredReminders();
}

function refreshDrivesStatus() {
  if (!elements.drivesStatus || !window.pet.getDrives) return;
  window.pet.getDrives().then((state) => {
    if (!state) return;
    elements.drivesStatus.textContent = appState.drivesEnabled === false
      ? '她的需求：已关闭'
      : `她的需求：陪伴 ${state.companion}% · 好奇 ${state.curiosity}% · 关心 ${state.care}% · 玩耍 ${state.play}% · 今日主动 ${state.initiativesToday} 次`;
  }).catch(() => {});
}

function initiativeBlocked() {
  return sleeping || dragging || petting || document.hidden || isPanelOpen()
    || isQuietTime()
    || Boolean(perceptionSituation?.away);
}

function performInitiative(initiative) {
  if (!initiative || initiativeBlocked()) return;
  showSpeech(initiative.text, 7000);
  if (initiative.drive === 'care' || initiative.drive === 'play') {
    playSprayAction();
  } else if (initiative.drive === 'companion') {
    bounce();
    enterWalk('auto', 8000);
  } else {
    bounce();
    showEmote('♪');
  }
  refreshDrivesStatus();
}

let lastDriveInteractionSentAt = 0;
function noteDriveInteraction() {
  if (!window.pet.noteDriveInteraction) return;
  if (Date.now() - lastDriveInteractionSentAt < 30000) return;
  lastDriveInteractionSentAt = Date.now();
  window.pet.noteDriveInteraction().catch(() => {});
}

let activeSkillProposal = null;
let skillState = [];

function renderSkills() {
  if (!elements.skillList) return;
  elements.skillList.replaceChildren();
  if (!skillState.length) {
    const empty = document.createElement('p');
    empty.className = 'field-help';
    empty.textContent = '还没有技能。手动教她一个，或等她观察几天自己学会。';
    elements.skillList.appendChild(empty);
    return;
  }
  for (const skill of skillState) {
    const row = document.createElement('div');
    row.className = 'memory-item';
    const main = document.createElement('div');
    main.className = 'memory-main';
    const text = document.createElement('span');
    text.textContent = `${skill.name}：${skill.apps.map((appRef) => appRef.label).join(' → ')}`;
    const meta = document.createElement('small');
    meta.className = 'memory-meta';
    meta.textContent = skill.source === 'learned'
      ? `她自己学会的 · 用过 ${skill.accepts} 次`
      : `你教她的 · 用过 ${skill.accepts} 次`;
    main.append(text, meta);
    const run = document.createElement('button');
    run.type = 'button';
    run.className = 'text-button';
    run.textContent = '运行';
    run.addEventListener('click', async () => {
      run.disabled = true;
      const result = await window.pet.runSkill(skill.id);
      run.disabled = false;
      if (result.skills) { skillState = result.skills; renderSkills(); }
      elements.settingsMessage.textContent = result.ok
        ? `已依次打开 ${result.opened}/${result.total} 个应用。`
        : (result.error || '运行失败。');
      elements.settingsMessage.classList.toggle('error', !result.ok);
    });
    const remove = document.createElement('button');
    remove.type = 'button';
    remove.className = 'text-button';
    remove.textContent = '删除';
    remove.addEventListener('click', async () => {
      const result = await window.pet.removeSkill(skill.id);
      if (result.skills) { skillState = result.skills; renderSkills(); }
    });
    row.append(main, run, remove);
    elements.skillList.appendChild(row);
  }
}

function refreshSkills() {
  if (!window.pet.getSkills) return;
  window.pet.getSkills().then((list) => {
    skillState = Array.isArray(list) ? list : [];
    renderSkills();
  }).catch(() => {});
  if (elements.skillApps && Array.isArray(appState.customApps)) {
    const selected = new Set([...elements.skillApps.selectedOptions].map((option) => option.value));
    elements.skillApps.replaceChildren();
    for (const appItem of appState.customApps) {
      const option = document.createElement('option');
      option.value = appItem.id;
      option.textContent = appItem.label;
      option.selected = selected.has(appItem.id);
      elements.skillApps.appendChild(option);
    }
  }
}

function proposeSkill(skill) {
  if (!skill || initiativeBlocked()) return;
  activeSkillProposal = skill;
  showSpeech(`老样子？依次打开${skill.apps.map((appRef) => appRef.label).join('、')}。`, 30000);
  if (elements.skillActions) elements.skillActions.classList.remove('is-hidden');
  bounce();
}

const PRODUCTIVE_APPS = new Set([
  'Code', 'Visual Studio Code', 'WINWORD', 'EXCEL', 'POWERPNT',
  'ksolaunch', 'Obsidian', 'chrome', 'Google Chrome', 'msedge',
  'Microsoft Edge', 'firefox', 'JianyingPro'
]);

function checkProactive() {
  if (life.proactiveEnabled === false) return;
  if (!lastForegroundApp || !foregroundStartedAt) return;
  if (Date.now() - foregroundStartedAt < 50 * 60 * 1000) return;
  if (Date.now() - lastProactiveAt < 90 * 60 * 1000) return;
  if (sleeping || document.hidden || isPanelOpen()) return;
  if (isQuietTime() || perceptionSituation?.away) return;
  if (!PRODUCTIVE_APPS.has(lastForegroundApp)) return;
  const hour = new Date().getHours();
  if (hour >= 23 || hour < 7) return;
  lastProactiveAt = Date.now();
  const label = APP_LABELS[lastForegroundApp] || lastForegroundApp;
  showEmote('~');
  showSpeech(`你在 ${label} 里连续 50 分钟了，起来伸个懒腰吧。`, 7000);
  playSprayAction();
}

const WATER_RE = /(喝水|饮水|补水|一杯水|水杯|水\s*\d*\s*(?:ml|毫升))/i;
const WALK_RE = /(散步|走走|走两步|活动一下|休息一下)/i;

function playSprayAction() {
  if (isQuietTime()) return;
  if (sleeping || dragging || previewAnimation === 'spray') return;
  playIdleAction('spray');
}

function displayTimerReminder(text) {
  playReminderChime();
  showEmote('⏰');
  showSpeech(text, 8000);
  if (WATER_RE.test(text)) playSprayAction();
  elements.petCharacter.classList.add('excited');
  setTimeout(() => elements.petCharacter.classList.remove('excited'), 700);
  if (speakReplies) speakReply(text);
}

function displayScheduleReminder(reminder) {
  const title = reminder?.title || '日程提醒';
  const note = reminder?.note ? `，${reminder.note}` : '';
  const text = `日程：${title}${note}，到点了。`;
  playReminderChime();
  showEmote('⏰');
  showSpeech(text, 8000);
  clearTimeout(speechTimer);
  speechPersistent = true;
  activeScheduleReminder = reminder;
  elements.scheduleActions.classList.remove('is-hidden');
  // 10 秒后自动收起，不用一直占着桌面
  clearTimeout(scheduleAutoHideTimer);
  scheduleAutoHideTimer = setTimeout(() => hideSpeechBubble(), 10000);
  window.pet.ackScheduleReminder(reminder.id).catch(() => {});
  elements.petCharacter.classList.add('excited');
  setTimeout(() => elements.petCharacter.classList.remove('excited'), 700);
  if (WATER_RE.test(`${title} ${note}`)) playSprayAction();
  if (WALK_RE.test(`${title} ${note}`)) showWalkScene('schedule');
  if (speakReplies) speakReply(text);
}

function isWalkCommand(text) {
  const value = String(text || '').replace(/[\s，。！？!?、,.]/g, '');
  return /^(去|起来|带我|我们|咱们)?(散步|走走|走两步|活动一下|休息一下|出去走走)$/.test(value);
}

// 散步：不再播公园场景片，她真的在桌面上走（见动作状态机 enterWalk）
function showWalkScene(reason = 'manual') {
  if (sleeping) wakeUp(true);
  const started = enterWalk(reason, 24000);
  if (started && reason !== 'schedule') {
    showSpeech('起来走两步，活动一下。', 3200);
  }
  return started;
}

function hideWalkScene() {
  exitWalk();
}

const AGENT_LABELS = { thinking: '思考中', working: '干活中', attention: '待确认', error: '出错了' };

const petState = {
  agent: 'idle',
  agentMessage: '',
  transient: null
};

let workingAnimationActive = false;

function setPetState(patch) {
  const previous = { ...petState };
  Object.assign(petState, patch);
  applyPetState(previous);
}

function applyPetState(previous) {
  const agent = petState.agent;
  if (elements.agentBadge) {
    elements.agentBadge.textContent = AGENT_LABELS[agent] || agent;
    elements.agentBadge.classList.toggle('attention', agent === 'attention');
    elements.agentBadge.classList.toggle('error', agent === 'error');
    elements.agentBadge.classList.toggle('is-hidden', agent === 'idle');
  }

  if (previous.agent !== agent) {
    if (agent === 'attention') {
      showEmote('!');
      showSpeech(`需要你确认：${petState.agentMessage || 'Agent 停下来等你了。'}`, 6500);
    } else if (agent === 'error') {
      shake();
      showSpeech(`Agent 出错了：${petState.agentMessage || '看一眼吧。'}`, 6500);
    } else if (agent === 'working') {
      showEmote('♪');
      showSpeech(petState.agentMessage || '我在干活，有进展告诉你。', 3200);
    } else if (agent === 'thinking') {
      showEmote('?');
    }
  }

  if (agent === 'thinking') startThinking();
  else if (previous.agent === 'thinking') stopThinking();

  if (agent === 'working') startWorkingAnimation();
  else stopWorkingAnimation();

  if (previous.transient !== petState.transient) {
    if (petState.transient === 'done') playIdleMotion('hop', '♪');
    else if (petState.transient === 'failed') shake();
    if (petState.transient) {
      const current = petState.transient;
      setTimeout(() => {
        if (petState.transient === current) setPetState({ transient: null });
      }, 1600);
    }
  }
}

function canPlayWorkingAnimation() {
  return petState.agent === 'working' && !sleeping && !dragging && !petting && !document.hidden;
}

function startWorkingAnimation() {
  if (workingAnimationActive || !canPlayWorkingAnimation()) return;
  workingAnimationActive = playPetAnimation('swim', { hold: true });
}

function stopWorkingAnimation() {
  if (!workingAnimationActive) return;
  workingAnimationActive = false;
  stopPetAnimation();
}

function applyAgentStatus(state) {
  if (!state || !state.status || state.status === 'idle') {
    agentStatusState = null;
    setPetState({ agent: 'idle', agentMessage: '' });
    return;
  }
  agentStatusState = state;
  setPetState({ agent: state.status, agentMessage: state.message || '' });
}

function updateState(nextState) {
  appState = { ...appState, ...nextState };
  elements.connectionStatus.replaceChildren();
  const dot = document.createElement('i');
  dot.className = `status-dot${appState.hasApiKey ? ' online' : ''}`;
  const label = document.createTextNode(appState.hasApiKey ? 'DeepSeek 已连接' : '本地演示模式');
  elements.connectionStatus.append(dot, label);
  elements.toggleTop.classList.toggle('active', appState.alwaysOnTop);
  elements.toggleTop.title = appState.alwaysOnTop ? '取消置顶' : '保持置顶';
  elements.keyStatus.textContent = appState.hasApiKey
    ? '已保存密钥。新密钥留空时不会改变现有密钥。'
    : '密钥通过 Windows 系统加密后仅保存在本机。';
  if (elements.voiceSelect && appState.voiceId) elements.voiceSelect.value = appState.voiceId;
  elements.voiceEnabled.checked = speakReplies;
  elements.toggleVoice.classList.toggle('active', speakReplies);
  elements.contextEnabled.checked = appState.contextEnabled !== false;
  if (elements.autoMemoryEnabled) elements.autoMemoryEnabled.checked = appState.autoMemoryEnabled !== false;
  if (elements.reflectionEnabled) elements.reflectionEnabled.checked = appState.reflectionEnabled !== false;
  if (elements.perceptionEnabled) elements.perceptionEnabled.checked = appState.perceptionEnabled !== false;
  if (elements.drivesEnabled) elements.drivesEnabled.checked = appState.drivesEnabled !== false;
  if (elements.skillsEnabled) elements.skillsEnabled.checked = appState.skillsEnabled !== false;
  if (elements.activityLevel) elements.activityLevel.value = appState.activityLevel || 'normal';
  updateForegroundUI();
  populateVoiceOptions();
  renderCustomApps();
}

function renderCustomApps() {
  const apps = Array.isArray(appState.customApps) ? appState.customApps : [];
  elements.customAppList.replaceChildren();
  if (!apps.length) {
    const empty = document.createElement('div');
    empty.className = 'custom-app-empty';
    empty.textContent = '还没有自定义应用。';
    elements.customAppList.appendChild(empty);
    return;
  }
  for (const item of apps) {
    const row = document.createElement('div');
    row.className = 'custom-app-item';
    const meta = document.createElement('div');
    meta.className = 'custom-app-meta';
    const label = document.createElement('div');
    label.className = 'custom-app-label';
    label.textContent = item.label;
    const appPath = document.createElement('div');
    appPath.className = 'custom-app-path';
    appPath.textContent = item.path;
    meta.append(label, appPath);
    const remove = document.createElement('button');
    remove.type = 'button';
    remove.className = 'custom-app-remove';
    remove.textContent = '移除';
    remove.addEventListener('click', async () => {
      remove.disabled = true;
      const result = await window.pet.removeCustomApp(item.id);
      if (result.ok) {
        appState.customApps = result.apps;
        renderCustomApps();
      } else {
        remove.disabled = false;
        elements.settingsMessage.textContent = result.error || '移除失败。';
        elements.settingsMessage.classList.add('error');
      }
    });
    row.append(meta, remove);
    elements.customAppList.appendChild(row);
  }
}

function syncVoiceRows() {
  const engine = elements.voiceEngine.value || 'edge';
  elements.edgeVoiceRow.classList.toggle('is-hidden', engine !== 'edge');
  elements.deepseekVoiceRow.classList.toggle('is-hidden', engine !== 'deepseek');
  elements.voiceStatus.classList.remove('error');
  elements.voiceStatus.textContent = engine === 'edge'
    ? 'Edge TTS 免费在线，需要联网；非官方接口。'
    : '使用 DeepSeek TTS，需要 API Key；按字符计费。';
}

function populateVoiceOptions() {
  const voices = Array.isArray(appState.edgeVoices) ? appState.edgeVoices : [];
  elements.edgeVoice.replaceChildren();
  for (const voice of voices) {
    const option = document.createElement('option');
    option.value = voice.id;
    option.textContent = voice.label || voice.id;
    elements.edgeVoice.appendChild(option);
  }
  if (appState.edgeVoice) elements.edgeVoice.value = appState.edgeVoice;
  if (appState.voiceEngine) elements.voiceEngine.value = appState.voiceEngine;
  if (appState.voiceId) elements.voiceSelect.value = appState.voiceId;
  if (appState.voiceRate) elements.voiceRate.value = appState.voiceRate;
  syncVoiceRows();
}

function populateModels() {
  elements.modelSelect.replaceChildren();
  const labels = {
    'deepseek-flash': 'DeepSeek Flash · 快速日常聊天',
    'deepseek-v4-pro': 'DeepSeek V4 Pro · 更强推理能力'
  };
  for (const model of appState.models) {
    const option = document.createElement('option');
    option.value = model;
    option.textContent = labels[model] || model;
    option.selected = model === appState.model;
    elements.modelSelect.appendChild(option);
  }
}

/* ---------------- 面板 ---------------- */

function setIgnoreMouse(next) {
  if (next === ignoreMouseState) return;
  ignoreMouseState = next;
  window.pet.setIgnoreMouse(next);
}

function showPetToolbar() {
  clearTimeout(toolbarHideTimer);
  toolbarHideTimer = null;
  document.body.classList.add('pet-ui');
  elements.petToolbar.classList.add('is-visible');
}

function hidePetToolbarSoon() {
  if (!document.body.classList.contains('pet-ui') && !elements.petToolbar.classList.contains('is-visible')) return;
  if (toolbarHideTimer) return;
  toolbarHideTimer = setTimeout(() => {
    toolbarHideTimer = null;
    document.body.classList.remove('pet-ui');
    elements.petToolbar.classList.remove('is-visible');
  }, 900);
}

function hidePetToolbarNow() {
  clearTimeout(toolbarHideTimer);
  toolbarHideTimer = null;
  document.body.classList.remove('pet-ui');
  elements.petToolbar.classList.remove('is-visible');
}

async function showChat() {
  clearTimeout(onboardTimer);
  hidePetToolbarNow();
  await ensureWindowExpanded();
  if (sleeping) wakeUp(true);
  closeQuickTalk({ sync: false });
  elements.deskPanel.classList.add('is-hidden');
  elements.settingsPanel.classList.add('is-hidden');
  elements.chatPanel.classList.remove('is-hidden');
  hideSpeechBubble();
  setIgnoreMouse(false);
  setTimeout(() => elements.chatInput.focus(), 120);
  scrollToLatest();
  syncWindowMode();
}

function toggleChat() {
  if (elements.chatPanel.classList.contains('is-hidden')) showChat();
  else {
    elements.chatPanel.classList.add('is-hidden');
    syncWindowMode();
  }
}

async function showSettings(from = 'pet') {
  clearTimeout(onboardTimer);
  refreshDrivesStatus();
  refreshSkills();
  hidePetToolbarNow();
  await ensureWindowExpanded();
  if (sleeping) wakeUp(true);
  closeQuickTalk({ sync: false });
  settingsReturn = from;
  elements.chatPanel.classList.add('is-hidden');
  elements.deskPanel.classList.add('is-hidden');
  elements.settingsPanel.classList.remove('is-hidden');
  startMemoryGraphLoop();
  hideSpeechBubble();
  elements.apiKeyInput.value = '';
  elements.settingsMessage.textContent = '';
  elements.settingsMessage.classList.remove('error');
  elements.voiceEnabled.checked = speakReplies;
  elements.voiceEngine.value = appState.voiceEngine || 'edge';
  if (appState.edgeVoice) elements.edgeVoice.value = appState.edgeVoice;
  if (appState.voiceId) elements.voiceSelect.value = appState.voiceId;
  if (appState.voiceRate) elements.voiceRate.value = appState.voiceRate;
  syncVoiceRows();
  elements.hotwordEnabled.checked = hotwordActive;
  elements.hotwordStatus.classList.remove('error');
  elements.hotwordStatus.textContent = hotwordActive
    ? (lastHotwordHeard ? `上次听到：${lastHotwordHeard}` : '待命中：喊“鲸小深”或“小深”就行。')
    : '开启后麦克风常开，按 ASR 计费；隐藏到托盘会暂停。';
  if (elements.localWakeEnabled) elements.localWakeEnabled.checked = Boolean(life.localWake);
  if (life.localWake) {
    updateLocalWakeStatus('本地待命中：喊“大肥鱼”开始持续对话，待机音频不上传。');
  } else {
    updateLocalWakeStatus('本地识别“大肥鱼”，待机音频不上传；唤醒后进入持续对话。');
  }
  elements.micSensitivity.value = micSensitivity;
  elements.notificationsEnabled.checked = life.notifications !== false;
  elements.controlEnabled.checked = life.controlEnabled === true;
  elements.autoStart.checked = life.autoStart !== false;
  elements.contextEnabled.checked = appState.contextEnabled !== false;
  elements.proactiveEnabled.checked = life.proactiveEnabled !== false;
  elements.autoHideFullscreen.checked = appState.autoHideFullscreen !== false;
  elements.localAgentEnabled.checked = appState.localAgentEnabled !== false;
  if (elements.autoMemoryEnabled) elements.autoMemoryEnabled.checked = appState.autoMemoryEnabled !== false;
  if (elements.reflectionEnabled) elements.reflectionEnabled.checked = appState.reflectionEnabled !== false;
  if (elements.perceptionEnabled) elements.perceptionEnabled.checked = appState.perceptionEnabled !== false;
  if (elements.drivesEnabled) elements.drivesEnabled.checked = appState.drivesEnabled !== false;
  if (elements.skillsEnabled) elements.skillsEnabled.checked = appState.skillsEnabled !== false;
  if (elements.activityLevel) elements.activityLevel.value = appState.activityLevel || 'normal';
  updateForegroundUI();
  renderCustomApps();
  renderMemory();
  if (elements.updateStatus) {
    elements.updateStatus.textContent = `当前版本：${appState.version || '—'}`;
    elements.applyUpdate.classList.add('is-hidden');
  }
  setIgnoreMouse(false);
  syncWindowMode();
}

function closeSettings() {
  elements.settingsPanel.classList.add('is-hidden');
  if (settingsReturn === 'chat') showChat();
  else syncWindowMode();
}

function updateDeskDate() {
  const date = new Date();
  const weekdays = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];
  elements.deskDate.textContent = `${date.getMonth() + 1} 月 ${date.getDate()} 日 · ${weekdays[date.getDay()]}`;
}

async function showDesk(options = {}) {
  clearTimeout(onboardTimer);
  hidePetToolbarNow();
  await ensureWindowExpanded();
  if (sleeping) wakeUp(true);
  closeQuickTalk({ sync: false });
  const { focusInput = false } = options;
  elements.chatPanel.classList.add('is-hidden');
  elements.settingsPanel.classList.add('is-hidden');
  elements.deskPanel.classList.remove('is-hidden');
  hideSpeechBubble();
  updateDeskDate();
  renderTasks();
  elements.deskStatus.textContent = '';
  elements.deskStatus.classList.remove('show');
  setIgnoreMouse(false);
  lastInteraction = Date.now();
  if (focusInput) setTimeout(() => elements.taskInput.focus(), 120);
  syncWindowMode();
}

function closeDesk() {
  elements.deskPanel.classList.add('is-hidden');
  clearTimeout(showDeskStatus.timer);
  elements.deskStatus.classList.remove('show');
  syncWindowMode();
}

function showDeskStatus(text) {
  elements.deskStatus.textContent = text;
  elements.deskStatus.classList.add('show');
  clearTimeout(showDeskStatus.timer);
  showDeskStatus.timer = setTimeout(() => elements.deskStatus.classList.remove('show'), 2200);
}

function toggleDesk() {
  if (elements.deskPanel.classList.contains('is-hidden')) showDesk({ focusInput: true });
  else closeDesk();
}

function isPanelOpen() {
  return !elements.chatPanel.classList.contains('is-hidden') ||
    !elements.deskPanel.classList.contains('is-hidden') ||
    !elements.settingsPanel.classList.contains('is-hidden') ||
    !elements.quickTalk.classList.contains('is-hidden');
}

async function ensureWindowExpanded() {
  if (windowExpanded) return;
  windowExpanded = true;
  document.body.classList.remove('compact');
  try {
    await window.pet.setExpanded(true);
  } catch {
    // 窗口展开失败时保持当前布局
  }
}

function syncWindowMode() {
  if (isPanelOpen()) {
    if (!windowExpanded) ensureWindowExpanded();
    return;
  }
  if (!windowExpanded) return;
  windowExpanded = false;
  document.body.classList.add('compact');
  window.pet.setExpanded(false);
}

/* ---------------- 聊天 ---------------- */

function rememberWhale(event) {
  const today = todayKey();
  const book = life.whaleBook ||= { days:0, entries:[] };
  if (book.date !== today) { book.days++; book.date=today; }
  if (!book.entries.some(x=>x.day===today && x.event===event)) {
    book.entries.unshift({day:today,event});
    book.entries.length=Math.min(book.entries.length,30);
  }
  book.last=Date.now();
  book.event=event;
  saveLife();
}
function whaleMood() {
  if (sleeping) return '困了';
  if (isQuietTime()) return '安静陪伴';
  const book=life.whaleBook;
  if (!book || Date.now()-book.last>1800000) return '平静';
  return book.event==='一起完成专注' ? '满足' : '开心';
}
function whaleStatus() {
  const days=life.whaleBook?.days || 0;
  const score=Math.min(100,Math.round(life.affinity*0.6)+Math.min(days,20)*2);
  return whaleMood()+' · '+(score>=70?'老搭档':score>=25?'熟悉':'初识')+' '+score+'/100 · 互动 '+days+' 天';
}
async function planWithWhale(text, quick) {
  const task=text.replace(/^AI拆解[：: ]*/i,'').trim();
  const reply=msg=>{
    addMessage('assistant',msg,{record:false});
    if (quick) { showSpeech(msg, 12000); setQuickStatus('点击气泡可展开完整对话'); }
  };
  addMessage('user',text,{record:false});
  if (!task) return reply('例如，AI拆解 准备周五汇报');
  if (!appState.hasApiKey) return reply('请先在设置里连接 DeepSeek。');
  const lock=quick ? setQuickBusy : setBusy;
  lock(true);
  if (quick) setQuickStatus("正在拆解任务…");
  try {
    const result=await window.pet.sendChat({
      messages:[{role:'user',content:task}],
      context:'把这项任务拆成3至5个步骤，逐项写预计时间和验收标准，最后给出现在能做的第一步。只给建议，不执行。'
    });
    reply(result.ok ? result.content : '拆解失败，'+result.error);
  } catch { reply('暂时无法连接，请稍后再试。'); }
  finally { lock(false); }
}
function whaleCommand(input) {
  const text=input.trim().replace(/[。！？?！]+$/,'');
  if (text==='鲸鱼状态') return whaleStatus();
  if (text==='共同经历') return life.whaleBook?.entries.slice(0,5).map(x=>x.day+' '+x.event).join('，') || '还没有记录。摸摸我的头，记下第一天吧。';
  if (text==='今日清单') {
    const tasks=life.tasks.filter(t=>!t.done);
    return tasks.length ? tasks.map((t,i)=>(i+1)+'. '+t.text).join('\n') : '没有未完成的待办。';
  }
  if (text==='潜水' || text==='回声定位') {
    if (sleeping || dragging || previewAnimation) return '等我停下来再试。';
    playIdleMotion(text==='潜水'?'dive':'sonar');
    return text==='潜水'?'咕噜，潜下去啦。':'收到你的回声啦。';
  }
  return '';
}
function buildChatContext() {
  const pending = life.tasks
    .filter((task) => !task.done)
    .slice()
    .sort((a, b) => (a.dueAt || Number.MAX_SAFE_INTEGER) - (b.dueAt || Number.MAX_SAFE_INTEGER));
  const done = life.tasks.length - pending.length;
  const focus = focusEndsAt
    ? `用户正在专注，还剩 ${Math.max(1, Math.ceil((focusEndsAt - Date.now()) / 60000))} 分钟。`
    : '';
  return [
    `用户今天记了 ${life.tasks.length} 件待办，完成 ${done} 件。`,
    pending.length
      ? `未完成：${pending.slice(0, 8).map((task) => taskDisplay(task)).join('；')}。`
      : '',
    focus,
    '桌宠心情和熟悉度：'+whaleStatus(),
    `桌宠状态：${MODE_TEXT[mode] || mode}。`
  ].filter(Boolean).join('\n');
}

function setBusy(value) {
  busy = value;
  elements.sendButton.disabled = value;
  elements.chatForm.setAttribute('aria-busy', String(value));
}

function renderAgentTasks() {
  if (!elements.agentTaskList) return;
  elements.agentTaskList.replaceChildren();
  if (!agentTasks.length) {
    const empty = document.createElement('li');
    empty.className = 'agent-task-help';
    empty.textContent = '还没有后台任务。';
    elements.agentTaskList.appendChild(empty);
    return;
  }
  const labels = {
    queued: '排队中',
    running: '执行中',
    done: '完成',
    failed: '失败',
    cancelled: '已取消',
    interrupted: '已中断'
  };
  for (const task of agentTasks.slice().reverse()) {
    const item = document.createElement('li');
    item.className = `agent-task-item ${task.status || 'queued'}`;
    const head = document.createElement('div');
    head.className = 'agent-task-item-head';
    const prompt = document.createElement('span');
    prompt.className = 'agent-task-prompt';
    prompt.textContent = task.prompt;
    const status = document.createElement('span');
    status.className = 'agent-task-status';
    status.textContent = labels[task.status] || task.status;
    head.append(prompt, status);
    item.appendChild(head);
    if (task.progress) {
      const progress = document.createElement('div');
      progress.className = 'agent-task-progress';
      progress.textContent = task.progress;
      item.appendChild(progress);
    }
    if (Array.isArray(task.steps) && task.steps.length) {
      const steps = document.createElement('ul');
      steps.className = 'agent-task-steps';
      for (const step of task.steps) {
        const line = document.createElement('li');
        const mark = step.status === 'error' ? '×' : step.status === 'running' ? '…' : '✓';
        line.className = step.status === 'error' ? 'error' : '';
        line.textContent = `${mark} ${step.label || step.name}${step.summary ? ` · ${step.summary}` : ''}`;
        steps.appendChild(line);
      }
      item.appendChild(steps);
    }
    if (task.status === 'done' && task.result) {
      const result = document.createElement('div');
      result.className = 'agent-task-result';
      result.textContent = task.result;
      item.appendChild(result);
    }
    if (task.status === 'failed' && task.error) {
      const error = document.createElement('div');
      error.className = 'agent-task-result';
      error.textContent = task.error;
      item.appendChild(error);
    }
    const actions = document.createElement('div');
    actions.className = 'agent-task-actions';
    if (task.status === 'running' || task.status === 'queued') {
      const cancel = document.createElement('button');
      cancel.type = 'button';
      cancel.textContent = '停止';
      cancel.addEventListener('click', async () => {
        await window.pet.cancelAgentTask(task.id);
      });
      actions.appendChild(cancel);
    } else {
      const retry = document.createElement('button');
      retry.type = 'button';
      retry.textContent = '重试';
      retry.addEventListener('click', async () => {
        await window.pet.retryAgentTask(task.id);
      });
      actions.appendChild(retry);
    }
    item.appendChild(actions);
    elements.agentTaskList.appendChild(item);
  }
}

async function loadAgentTasks() {
  try {
    agentTasks = await window.pet.listAgentTasks();
    renderAgentTasks();
  } catch {
    agentTasks = [];
    renderAgentTasks();
  }
}

async function submitAgentTask() {
  const prompt = elements.agentTaskInput.value.trim();
  if (!prompt) return;
  elements.agentTaskInput.value = '';
  const result = await window.pet.createAgentTask(prompt);
  if (result.ok) {
    elements.deskStatus.textContent = '已放到后台，进度会显示在这里。';
    elements.deskStatus.classList.add('show');
    setTimeout(() => elements.deskStatus.classList.remove('show'), 2600);
  } else {
    elements.deskStatus.textContent = result.error || '添加任务失败。';
    elements.deskStatus.classList.add('show');
  }
}

async function handleAgentTaskCommand(text) {
  const match = String(text || '').match(/^(?:后台做|交给后台|后台任务)[：:\s]*(.+)$/);
  if (!match) return '';
  const prompt = match[1].trim();
  if (!prompt) return '后台要做什么？说“后台做：查一下……”就行。';
  const result = await window.pet.createAgentTask(prompt);
  if (!result.ok) return result.error || '添加后台任务失败。';
  return `好，已经放到后台：${prompt.slice(0, 60)}。进度可以在今日便签里看。`;
}

function formatTaskDue(dueAt) {
  if (!dueAt) return '';
  const date = new Date(dueAt);
  const now = new Date();
  const dayStart = (value) => new Date(value.getFullYear(), value.getMonth(), value.getDate()).getTime();
  const dayDiff = Math.round((dayStart(date) - dayStart(now)) / 86400000);
  const time = `${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`;
  if (dayDiff === 0) return `今天 ${time}`;
  if (dayDiff === 1) return `明天 ${time}`;
  if (dayDiff === 2) return `后天 ${time}`;
  if (dayDiff === -1) return `昨天 ${time}`;
  return `${date.getMonth() + 1}/${date.getDate()} ${time}`;
}

function taskDisplay(task) {
  const when = formatTaskDue(task.dueAt);
  return when ? `${when} ${task.text}` : task.text;
}

function parseSchedule(text) {
  const raw = String(text || '').trim();
  if (!raw) return null;
  const match = raw.match(/(今天|明天|后天|今晚)?\s*(上午|下午|中午|晚上|凌晨)?\s*(\d{1,2}|[零〇一二两三四五六七八九十]+)\s*(?:[:：点时])\s*(\d{1,2}|半|[零〇一二两三四五六七八九十]+)?\s*分?/);
  if (!match) return null;
  let hour = parseChineseNumber(match[3]);
  if (!Number.isFinite(hour) || hour < 0 || hour > 23) return null;
  const minuteRaw = match[4];
  let minute = minuteRaw ? parseChineseNumber(minuteRaw) : 0;
  if (minuteRaw === '半') minute = 30;
  if (!Number.isFinite(minute) || minute < 0 || minute > 59) minute = 0;
  if (['下午', '晚上'].includes(match[2]) || match[1] === '今晚') {
    if (hour < 12) hour += 12;
  } else if (match[2] === '中午' && hour < 11) {
    hour += 12;
  } else if (match[2] === '凌晨' && hour === 12) {
    hour = 0;
  }
  let offset = 0;
  let explicitDate = false;
  if (match[1] === '今天' || match[1] === '今晚') {
    explicitDate = true;
  } else if (match[1] === '明天') {
    offset = 1;
    explicitDate = true;
  } else if (match[1] === '后天') {
    offset = 2;
    explicitDate = true;
  }
  const now = new Date();
  const date = new Date(now.getFullYear(), now.getMonth(), now.getDate() + offset, hour, minute, 0, 0);
  if (!explicitDate && date.getTime() <= now.getTime()) date.setDate(date.getDate() + 1);
  const clean = raw
    .replace(match[0], '')
    .replace(/^[，,。.!！?？\s]+|[，,。.!！?？\s]+$/g, '')
    .trim() || '日程';
  return { text: clean.slice(0, 120), dueAt: date.getTime(), label: formatTaskDue(date.getTime()) };
}

function findTaskByQuery(query) {
  const value = String(query || '').trim();
  if (!value) return null;
  return life.tasks.find((task) => !task.done && (task.text.includes(value) || value.includes(task.text))) || null;
}

async function attachTaskReminder(task) {
  if (!task?.dueAt || task.done || task.reminderId) return;
  if (task.dueAt <= Date.now() + 3000) return;
  try {
    const result = await window.pet.addReminder({ dueAt: task.dueAt, text: `日程：${task.text}` });
    if (result.ok && result.reminder) {
      task.reminderId = result.reminder.id;
      saveLife();
    }
  } catch {
    // reminder is optional
  }
}

async function clearTaskReminder(task) {
  if (!task?.reminderId) return;
  const id = task.reminderId;
  task.reminderId = '';
  saveLife();
  try {
    await window.pet.cancelReminder(id);
  } catch {
    // ignore
  }
}

async function handleScheduleCommand(text) {
  const raw = String(text || '').trim();
  if (!raw) return '';

  if (/^(?:今天|今日|现在)?\s*(?:有什么|还有(?:什么|哪些)?|我的)\s*(?:安排|日程|待办|计划)|^(?:看看|列出|列一下)\s*(?:今天|今日)?\s*(?:的)?\s*(?:安排|日程|待办)/.test(raw)) {
    const external = await window.pet.getSchedule().catch(() => null);
    if (external?.ok && external.tasks?.length) return external.summary;
    const pending = life.tasks.filter((task) => !task.done);
    if (!pending.length) return '今天还没有安排。要现在加一件吗？';
    const shown = pending.slice(0, 8).map((task) => taskDisplay(task)).join('；');
    return `今天有 ${pending.length} 件：${shown}。`;
  }

  const addMatch = raw.match(/^(?:把|将|帮我)?\s*(.+?)\s*(?:加到|加入|记到|安排到|放进)\s*(?:今天|明天|后天)?\s*(?:的)?\s*(?:日程|安排|待办|计划)(?:里|中)?\s*[。.!！?？]*$/);
  if (addMatch) {
    const external = await window.pet.getSchedule().catch(() => null);
    const body = addMatch[1].trim();
    const schedule = parseSchedule(body);
    if (external?.ok) {
      if (!schedule) return '我能写进每日时刻，但要带上时间，比如“把 15:00 交周报加到日程”。';
      const result = await window.pet.addScheduleTask({
        title: schedule.text,
        dueAt: schedule.dueAt
      });
      if (!result.ok) return result.error || '写入每日时刻失败。';
      return `好，已加进每日时刻：${formatTaskDue(schedule.dueAt)} ${schedule.text}。`;
    }
    const task = addTask(body);
    if (!task) return '没看清要加什么。';
    requestSession.noteTask(task);
    if (schedule) return `好，已加到日程：${formatTaskDue(task.dueAt)} ${task.text}。`;
    return `好，已加到待办：${task.text}。没有识别到时间。`;
  }

  const completeMatch = raw.match(/^(?:完成|做完了|搞定|划掉|标记完成)\s*[：:]?\s*(.+)$/);
  if (completeMatch) {
    const external = await window.pet.getSchedule().catch(() => null);
    if (external?.ok && external.tasks?.length) {
      return '我能看到「每日时刻」的日程，但还不能替你打勾；先在日程表里点完成吧。';
    }
    const task = findTaskByQuery(completeMatch[1]);
    if (!task) return `没找到未完成的“${completeMatch[1]}”。`;
    task.done = true;
    life.totalDone += 1;
    await clearTaskReminder(task);
    saveLife();
    renderTasks();
    return `好，完成了：${task.text}。`;
  }

  const rescheduleMatch = raw.match(/^(?:把)?\s*(.+?)\s*(?:改到|推迟到|挪到|延到)\s*(.+)$/);
  if (rescheduleMatch) {
    const external = await window.pet.getSchedule().catch(() => null);
    if (external?.ok && external.tasks?.length) {
      return '「每日时刻」的日程我现在只能读，不能改时间；先在日程表里调整吧。';
    }
    const task = findTaskByQuery(rescheduleMatch[1]);
    if (!task) return `没找到“${rescheduleMatch[1]}”。`;
    const schedule = parseSchedule(rescheduleMatch[2]);
    if (!schedule) return '没听清要改到几点。';
    await clearTaskReminder(task);
    task.dueAt = schedule.dueAt;
    saveLife();
    await attachTaskReminder(task);
    renderTasks();
    return `好，改到 ${formatTaskDue(task.dueAt)}：${task.text}。`;
  }

  return '';
}

function localSecretaryReply(text) {
  if (/待办|清单|安排|任务|今天.*(?:什么|事|做)/.test(text)) {
    if (life.tasks.length === 0) return '今天还没有记待办。要现在记一件吗？';
    const shown = life.tasks.slice(0, 6).map((task) => (task.done ? `${task.text}（已完成）` : taskDisplay(task)));
    const more = life.tasks.length > shown.length ? `，另外还有 ${life.tasks.length - shown.length} 件` : '';
    return `今天有 ${life.tasks.length} 件：${shown.join('；')}${more}。要现在挑一件吗？`;
  }
  if (/专注|番茄/.test(text)) {
    return '要开始 45 分钟专注吗？点便签上的“专注 45 分钟”，我安静陪着你。';
  }
  return '';
}

const APP_LABELS = {
  Code: 'VS Code',
  'Visual Studio Code': 'VS Code',
  'Code - Insiders': 'VS Code',
  chrome: 'Chrome',
  'Google Chrome': 'Chrome',
  msedge: 'Edge',
  'Microsoft Edge': 'Edge',
  firefox: 'Firefox',
  WeChat: '微信',
  微信: '微信',
  Weixin: '微信',
  QQ: 'QQ',
  WXWork: '企业微信',
  WeMeetApp: '腾讯会议',
  bilibili: '哔哩哔哩',
  哔哩哔哩: '哔哩哔哩',
  QQMusic: 'QQ音乐',
  JianyingPro: '剪映',
  QuarkCloudDrive: '夸克网盘',
  BaiduNetdisk: '百度网盘',
  blender: 'Blender',
  'blender-launcher': 'Blender',
  douyin: '抖音',
  抖音: '抖音',
  steam: 'Steam',
  Steam: 'Steam',
  Spotify: 'Spotify',
  WINWORD: 'Word',
  EXCEL: 'Excel',
  POWERPNT: 'PowerPoint',
  ksolaunch: 'WPS',
  Obsidian: 'Obsidian',
  explorer: '文件资源管理器',
  notepad: '记事本',
  WindowsTerminal: '终端',
  'Windows PowerShell': 'PowerShell',
  'Windows Terminal': '终端'
};

function localContextReply(text) {
  if (!/(我在(做|用|干嘛)|当前(应用|窗口|在用什么)|你在看(我|什么)|看看我在干嘛|你知道我在干嘛)/.test(text)) {
    return '';
  }
  const foreground = appState.foreground || {};
  if (!foreground.app) return '我现在还看不到你在用什么，等我几秒再看看？';
  const app = APP_LABELS[foreground.app] || foreground.app;
  const title = foreground.title ? `，窗口标题是「${foreground.title}」` : '';
  return `你现在在用 ${app}${title}。`;
}

function hideClipboardActions() {
  if (elements.clipboardActions) elements.clipboardActions.classList.add('is-hidden');
}

async function showClipboardText(text) {
  if (text && typeof text.then === 'function') text = await text;
  const value = String(text || '').trim().slice(0, 2000);
  await openQuickTalk();
  if (!value) {
    hideClipboardActions();
    setQuickStatus('剪贴板没有文本。', 'error');
    return;
  }
  clipboardDraft = value;
  elements.clipboardActions.classList.remove('is-hidden');
  elements.quickInput.value = clipboardDraft;
  elements.quickInput.focus();
  setQuickStatus('已读取剪贴板，选一个动作，或直接发送。');
}

function sendClipboardAction(action) {
  const source = (elements.quickInput.value || clipboardDraft).trim();
  if (!source) {
    setQuickStatus('剪贴板没有文本。', 'error');
    return;
  }
  const chinese = /[\u4e00-\u9fa5]/.test(source);
  const prompts = {
    summarize: '请用简洁中文总结下面这段内容，保留关键信息：\n\n',
    translate: chinese
      ? '请把下面这段内容翻译成英文：\n\n'
      : '请把下面这段内容翻译成中文：\n\n',
    explain: '请解释下面这段内容，必要时举例：\n\n',
    rewrite: '请把下面这段内容改写得更通顺、简洁，保留原意：\n\n'
  };
  const prompt = prompts[action];
  if (!prompt) return;
  hideClipboardActions();
  elements.quickInput.value = '';
  askFromQuick(prompt + source);
}

async function readClipboardFromSettings() {
  try {
    const text = await window.pet.readClipboard();
    showClipboardText(text);
  } catch {
    setQuickStatus('读取剪贴板失败。', 'error');
  }
}

function parseCustomAppAction(text) {
  const apps = Array.isArray(appState.customApps) ? appState.customApps : [];
  if (!apps.length) return null;
  let value = String(text || '').trim();
  value = value.replace(/^(?:大肥鱼|大肥魚|鲸小深|小深)\s*[，,、]?\s*/, '');
  value = value.replace(/^(?:请|麻烦|帮我|帮忙|给我)\s*/, '');
  const patterns = [
    /^(?:打开|启动|运行|开启|开)\s*(?:一下|下|个)?\s*(.+?)\s*(?:软件|应用|程序)?\s*[。.!！?？]*$/i,
    /^(?:把|将|给我|帮我)?\s*(.+?)\s*(?:打开|启动|运行|开启|开)(?:一下|下)?\s*[。.!！?？]*$/i
  ];
  let name = '';
  for (const pattern of patterns) {
    const match = value.match(pattern);
    if (match) {
      name = match[1].trim();
      break;
    }
  }
  if (!name) return null;
  const target = apps.find((item) => item.label.toLowerCase() === name.toLowerCase());
  if (!target) return null;
  return {
    type: 'open_custom_app',
    args: { id: target.id },
    label: `打开 ${target.label}`,
    confirm: false
  };
}

function parseLocalAction(text) {
  return parseCustomAppAction(text) || window.PetActionParser?.parseAction(text) || null;
}

async function sendCurrentMessage() {
  const text = elements.chatInput.value.trim();
  if (!text || busy) return;

  elements.chatInput.value = '';
  elements.chatInput.style.height = 'auto';
  if (/^AI拆解/i.test(text)) { requestSession.pause(); return planWithWhale(text,false); }
  const local = whaleCommand(text);
  if (local) {
    requestSession.pause();
    addMessage('user',text,{record:false});
    addMessage('assistant',local,{record:false});
    return;
  }
  if (isWalkCommand(text)) {
    addMessage('user', text);
    requestSession.pause();
    addMessage('assistant', '好，起来走两步。');
    showWalkScene('voice');
    return;
  }
  const plan = requestSession.plan(text);
  addMessage('user', text, { record: !plan?.report });
  if (plan) {
    await handleRequest(plan, 'chat');
    return;
  }
  const memoryReply = await handleMemoryCommand(text);
  if (memoryReply) {
    addMessage('assistant', memoryReply);
    if (speakReplies) speakReply(memoryReply);
    return;
  }
  const agentTaskReply = await handleAgentTaskCommand(text);
  if (agentTaskReply) {
    addMessage('assistant', agentTaskReply);
    if (speakReplies) speakReply(agentTaskReply);
    return;
  }
  const scheduleReply = await handleScheduleCommand(text);
  if (scheduleReply) {
    addMessage('assistant', scheduleReply);
    if (speakReplies) speakReply(scheduleReply);
    return;
  }
  const contextReply = localContextReply(text);
  if (contextReply) {
    addMessage('assistant', contextReply);
    if (speakReplies) speakReply(contextReply);
    return;
  }
  if (persona.isNicknameCall(text)) {
    respondToNickname();
    return;
  }
  setBusy(true);
  showTyping();
  lastInteraction = Date.now();

  if (!appState.hasApiKey) {
    await new Promise((resolve) => setTimeout(resolve, 450));
    removeTyping();
    const reply = window.PetRequests.plainReply(text, localSecretaryReply(text) || window.pet.localReply(text));
    addMessage('assistant', reply);
    if (speakReplies) speakReply(reply);
    showSpeech(reply.length > 26 ? '想认真聊天的话，先帮我连接 DeepSeek 吧。' : reply);
    setBusy(false);
    return;
  }

  try {
    const result = await window.pet.sendChat({
      messages: conversation.slice(-12),
      context: buildChatContext()
    });
    removeTyping();
    if (!result.ok) {
      if (result.code === 'NO_KEY') updateState({ hasApiKey: false });
      addMessage('assistant', `连接没成功：${result.error}`, { record: false });
      showSpeech('连接遇到一点小状况，打开设置看看吧。');
    } else {
      if (result.proposal?.type === 'document_search') return await confirmDocumentSearch(result.proposal, 'chat');
      const reply = result.proposal ? await confirmProposal(result.proposal) : window.PetRequests.plainReply(text, result.content);
      addMessage('assistant', reply);
      if (speakReplies) speakReply(reply);
    }
  } catch (error) {
    removeTyping();
    addMessage('assistant', `连接没成功：${error.message || '请检查网络后再试。'}`, { record: false });
  } finally {
    setBusy(false);
    elements.chatInput.focus();
  }
}

/* ---------------- 直接对话 ---------------- */

function setQuickStatus(text, tone = '') {
  elements.quickStatus.textContent = text || '';
  elements.quickStatus.classList.toggle('error', tone === 'error');
}

function setQuickBusy(value) {
  quickBusy = value;
  elements.quickInput.disabled = value;
  if (elements.quickSend) elements.quickSend.disabled = value;
  elements.quickMic.disabled = value;
  elements.quickTalk.classList.toggle('busy', value);
}

function stopAudio() {
  if (audioPlayer) {
    try { audioPlayer.pause(); } catch { /* ignore */ }
    audioPlayer = null;
  }
  // Playback was cut short: release the speech pump if it is waiting.
  if (speechEndResolver) {
    const resolve = speechEndResolver;
    speechEndResolver = null;
    resolve();
  }
  if (elements.petMotion) elements.petMotion.classList.remove('speaking');
  if (hotwordActive) {
    hotwordChunks = [];
    hotwordSpeaking = false;
  }
}

async function openQuickTalk() {
  clearTimeout(onboardTimer);
  hidePetToolbarNow();
  await ensureWindowExpanded();
  if (sleeping) wakeUp(true);
  elements.chatPanel.classList.add('is-hidden');
  elements.deskPanel.classList.add('is-hidden');
  elements.settingsPanel.classList.add('is-hidden');
  elements.quickTalk.classList.remove('is-hidden');
  document.body.classList.add('quick-open');
  hideClipboardActions();
  hideSpeechBubble();
  elements.quickSpeakToggle.classList.toggle('active', speakReplies);
  setIgnoreMouse(false);
  lastInteraction = Date.now();
  if (!quickBusy) {
    if (hotwordActive) {
      setQuickStatus('待命中：喊“鲸小深”或“小深”，也可以按 Ctrl+Alt+V 直接说话。');
    } else {
      setQuickStatus(appState.hasApiKey
        ? 'Ctrl+Alt+V 语音 · Enter 发送 · Esc 收起'
        : '本地模式：文字也能聊；语音需先在设置里连接 DeepSeek。');
    }
  }
  setTimeout(() => {
    if (!elements.quickTalk.classList.contains('is-hidden')) elements.quickInput.focus();
  }, 80);
  syncWindowMode();
}

function closeQuickTalk(options = {}) {
  const { discardVoice = true, keepAudio = false, sync = true } = options;
  if (continuousVoiceActive) stopContinuousVoice('close');
  cancelSpeechSession();
  if (chatStreamActive) window.pet.abortChatStream().catch(() => {});
  if (discardVoice && isRecording) stopVoiceInput(true);
  elements.quickTalk.classList.add('is-hidden');
  elements.quickTalk.classList.remove('continuous');
  document.body.classList.remove('quick-open');
  elements.quickTalk.classList.remove('recording');
  hideClipboardActions();
  setQuickStatus('');
  if (!keepAudio) stopAudio();
  if (sync) syncWindowMode();
}

function expandQuickTalk() {
  closeQuickTalk({ sync: false });
  showChat();
}

function respondToNickname(options = {}) {
  if (sleeping) wakeUp(true);
  life.affinity = Math.min(100, life.affinity + 2);
  saveLife();
  const lines = persona.nicknameReplies || [];
  let reply = pick(lines) || '……大肥鱼在。';
  if (lines.length > 1) {
    let guard = 0;
    while (reply === lastNicknameReply && guard < 10) {
      reply = pick(lines);
      guard += 1;
    }
  }
  lastNicknameReply = reply;
  addMessage('assistant', reply);
  showSpeech(reply, 3800);
  shake();
  setTimeout(() => bounce(), 420);
  if (speakReplies || options.voice) speakReply(reply, { force: Boolean(options.voice) });
  lastInteraction = Date.now();
  return reply;
}

// Voice streaming reply: the LLM answer streams in token by token, the
// chat bubble updates live, and each complete sentence is queued for TTS
// as soon as it arrives instead of waiting for the whole reply.
async function streamChatReply() {
  cancelSpeechSession();
  const sessionId = speechSessionId;
  const messageEl = addMessage('assistant', '', { record: false });
  const bubble = messageEl.querySelector('.message-bubble');
  chatStreamActive = true;
  voiceReplyActive = Boolean(speakReplies);
  let fullText = '';
  let rest = '';
  let resolveStream;
  const finished = new Promise((resolve) => { resolveStream = resolve; });
  const unsubscribe = window.pet.onChatStream((event) => {
    if (!event || typeof event !== 'object') return;
    if (event.type === 'token') {
      if (!fullText) {
        setQuickStatus('');
        stopThinking(); // 开始说话了，思考动作收起
      }
      fullText += event.token;
      if (bubble) bubble.textContent = fullText;
      const combined = rest + event.token;
      const { sentences, rest: nextRest } = extractCompleteSentences(combined);
      rest = nextRest;
      for (const sentence of sentences) {
        if (speakReplies) enqueueSpeechSentence(sentence, sessionId);
        showSpeech(sentence, 3600);
      }
      scrollToLatest();
    } else if (event.type === 'done' || event.type === 'error' || event.type === 'aborted') {
      resolveStream(event);
    }
  });
  try {
    const started = await window.pet.sendChatStream({
      messages: conversation.slice(-12),
      context: buildChatContext()
    });
    if (!started?.ok) {
      throw new Error(started?.error || '连接没成功。');
    }
    const endEvent = await finished;
    if (endEvent.proposal && sessionId === speechSessionId) {
      stopThinking();
      setQuickStatus('');
      if (endEvent.proposal.type === 'document_search') {
        messageEl.remove();
        voiceReplyActive = false;
        await confirmDocumentSearch(endEvent.proposal, 'quick');
        return '';
      }
      fullText = await confirmProposal(endEvent.proposal);
      if (bubble) bubble.textContent = fullText;
      rest = fullText;
    }
    if (endEvent.type === 'error') {
      throw new Error(endEvent.error || '连接没成功。');
    }
  } catch (error) {
    messageEl.remove();
    voiceReplyActive = false;
    throw error;
  } finally {
    unsubscribe();
    chatStreamActive = false;
  }
  if (rest.trim()) {
    if (speakReplies) enqueueSpeechSentence(rest.trim(), sessionId);
    showSpeech(rest.trim(), 3600);
  }
  if (!fullText.trim()) {
    messageEl.remove();
    voiceReplyActive = false;
    return '';
  }
  conversation.push({ role: 'assistant', content: fullText });
  return fullText;
}

async function askFromQuick(text, options = {}) {
  const value = String(text || '').trim();
  if (!value || quickBusy || busy) return;
  if (/^AI拆解/i.test(value)) {
    requestSession.pause();
    if (isRecording) stopVoiceInput(true);
    elements.quickInput.value='';
    return planWithWhale(value,true);
  }
  const local = whaleCommand(value);
  if (local) {
    requestSession.pause();
    if (isRecording) stopVoiceInput(true);
    elements.quickInput.value='';
    addMessage('user',value,{record:false});
    addMessage('assistant',local,{record:false});
    showSpeech(local, 8000);
    setQuickStatus('');
    return;
  }
  if (isWalkCommand(value)) {
    requestSession.pause();
    if (isRecording) stopVoiceInput(true);
    elements.quickInput.value = '';
    addMessage('user', value);
    addMessage('assistant', '好，起来走两步。');
    setQuickStatus('起来走两步。');
    if (continuousVoiceActive) stopContinuousVoice('manual');
    showWalkScene('voice');
    return;
  }
  const plan = requestSession.plan(value);
  if (plan) {
    if (isRecording) stopVoiceInput(true);
    elements.quickInput.value = '';
    addMessage('user', value, { record: !plan.report });
    await handleRequest(plan, 'quick');
    if (!elements.quickTalk.classList.contains('is-hidden')) elements.quickInput.focus();
    return;
  }
  const memoryReply = await handleMemoryCommand(value);
  if (memoryReply) {
    if (isRecording) stopVoiceInput(true);
    elements.quickInput.value = '';
    addMessage('user', value);
    addMessage('assistant', memoryReply);
    setQuickStatus(memoryReply);
    if (speakReplies) speakReply(memoryReply);
    return;
  }
  const agentTaskReply = await handleAgentTaskCommand(value);
  if (agentTaskReply) {
    if (isRecording) stopVoiceInput(true);
    elements.quickInput.value = '';
    addMessage('user', value);
    addMessage('assistant', agentTaskReply);
    setQuickStatus(agentTaskReply);
    if (speakReplies) speakReply(agentTaskReply);
    return;
  }
  const scheduleReply = await handleScheduleCommand(value);
  if (scheduleReply) {
    if (isRecording) stopVoiceInput(true);
    elements.quickInput.value = '';
    addMessage('user', value);
    addMessage('assistant', scheduleReply);
    setQuickStatus(scheduleReply);
    if (speakReplies) speakReply(scheduleReply);
    return;
  }
  const contextReply = localContextReply(value);
  if (contextReply) {
    if (isRecording) stopVoiceInput(true);
    elements.quickInput.value = '';
    addMessage('user', value);
    addMessage('assistant', contextReply);
    setQuickStatus(contextReply);
    if (speakReplies) speakReply(contextReply);
    return;
  }
  if (persona.isNicknameCall(value)) {
    if (isRecording) stopVoiceInput(true);
    elements.quickInput.value = '';
    addMessage('user', value);
    respondToNickname({ voice: Boolean(options.voice) });
    setQuickStatus('');
    if (!elements.quickTalk.classList.contains('is-hidden')) elements.quickInput.focus();
    return;
  }
  if (isRecording) stopVoiceInput(true);
  elements.quickInput.value = '';
  addMessage('user', value);
  busy = true;
  setBusy(true);
  quickBusy = true;
  setQuickBusy(true);
  setQuickStatus('正在想…');
  startThinking();
  lastInteraction = Date.now();

  try {
    let reply = '';
    if (!appState.hasApiKey) {
      await new Promise((resolve) => setTimeout(resolve, 360));
      reply = window.PetRequests.plainReply(value, localSecretaryReply(value) || window.pet.localReply(value));
    } else if (options.voice && !window.PetRequests.needsControlReceipt(value)) {
      reply = await streamChatReply();
      setQuickStatus('');
      bounce();
      return;
    } else {
      const result = await window.pet.sendChat({
        messages: conversation.slice(-12),
        context: buildChatContext()
      });
      if (!result.ok) {
        if (result.code === 'NO_KEY') updateState({ hasApiKey: false });
        addMessage('assistant', `连接没成功：${result.error}`, { record: false });
        setQuickStatus(result.error || '连接没成功。', 'error');
        showSpeech('连接遇到一点小状况，打开设置看看吧。', 3600);
        return;
      }
      if (result.proposal?.type === 'document_search') return await confirmDocumentSearch(result.proposal, 'quick');
      reply = result.proposal ? await confirmProposal(result.proposal) : window.PetRequests.plainReply(value, result.content);
    }

    addMessage('assistant', reply);
    showSpeech(reply, Math.min(12000, Math.max(3000, 700 + reply.length * 90)));
    setQuickStatus('');
    bounce();
    if (speakReplies) speakReply(reply);
  } catch (error) {
    addMessage('assistant', `连接没成功：${error.message || '请检查网络。'}`, { record: false });
    setQuickStatus('连接没成功，检查一下网络。', 'error');
  } finally {
    stopThinking();
    busy = false;
    setBusy(false);
    setQuickBusy(false);
    if (!elements.quickTalk.classList.contains('is-hidden')) elements.quickInput.focus();
  }
}

function mergeFloat32(chunks) {
  let total = 0;
  for (const chunk of chunks) total += chunk.length;
  const merged = new Float32Array(total);
  let offset = 0;
  for (const chunk of chunks) {
    merged.set(chunk, offset);
    offset += chunk.length;
  }
  return merged;
}

function downsampleBuffer(buffer, inputRate, outputRate) {
  if (inputRate === outputRate) return buffer;
  const ratio = inputRate / outputRate;
  const length = Math.round(buffer.length / ratio);
  const result = new Float32Array(length);
  let offset = 0;
  for (let index = 0; index < length; index += 1) {
    const next = Math.min(buffer.length, Math.round((index + 1) * ratio));
    let sum = 0;
    let count = 0;
    for (let cursor = offset; cursor < next; cursor += 1) {
      sum += buffer[cursor];
      count += 1;
    }
    result[index] = count > 0 ? sum / count : 0;
    offset = next;
  }
  return result;
}

function writeAscii(view, offset, text) {
  for (let index = 0; index < text.length; index += 1) {
    view.setUint8(offset + index, text.charCodeAt(index));
  }
}

function encodeWav(samples, sampleRate) {
  const buffer = new ArrayBuffer(44 + samples.length * 2);
  const view = new DataView(buffer);
  writeAscii(view, 0, 'RIFF');
  view.setUint32(4, 36 + samples.length * 2, true);
  writeAscii(view, 8, 'WAVE');
  writeAscii(view, 12, 'fmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, 1, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  writeAscii(view, 36, 'data');
  view.setUint32(40, samples.length * 2, true);
  let offset = 44;
  for (let index = 0; index < samples.length; index += 1) {
    const sample = Math.max(-1, Math.min(1, samples[index]));
    view.setInt16(offset, sample < 0 ? sample * 0x8000 : sample * 0x7fff, true);
    offset += 2;
  }
  return buffer;
}

function bufferToBase64(buffer) {
  const bytes = new Uint8Array(buffer);
  let binary = '';
  const chunkSize = 0x8000;
  for (let offset = 0; offset < bytes.length; offset += chunkSize) {
    binary += String.fromCharCode.apply(null, bytes.subarray(offset, offset + chunkSize));
  }
  return btoa(binary);
}

function cleanupAudio() {
  clearTimeout(recordTimer);
  recordTimer = null;
  if (processor) {
    processor.onaudioprocess = null;
    try { processor.disconnect(); } catch { /* ignore */ }
    processor = null;
  }
  if (sourceNode) {
    try { sourceNode.disconnect(); } catch { /* ignore */ }
    sourceNode = null;
  }
  if (gainNode) {
    try { gainNode.disconnect(); } catch { /* ignore */ }
    gainNode = null;
  }
  if (mediaStream) {
    mediaStream.getTracks().forEach((track) => track.stop());
    mediaStream = null;
  }
  if (audioCtx) {
    audioCtx.close().catch(() => {});
    audioCtx = null;
  }
}

function isContinuousExit(text) {
  const value = String(text || '').replace(/[\s，。！？!?、,.]/g, '');
  return /^(结束|退出|关闭|停止)(一下)?(连续)?(对话|聊天)?$/.test(value)
    || /^(先这样|不聊了|再见|拜拜|下次再聊|今天就到这|退下吧|退下)$/.test(value);
}

function isContinuousStart(text) {
  const value = String(text || '').replace(/[\s，。！？!?、,.]/g, '');
  return /^(开始|开启|进入|打开|来)?(持续|连续)(对话|聊天|通话)$/.test(value)
    || /^(开始|开启|进入|打开)?(聊天|聊聊|陪我聊|跟我聊|我们聊|咱们聊)(吧|一会|一会儿)?$/.test(value)
    || /^(陪我|跟我|和我|我们|咱们)(聊聊|聊天|说说话)(吧|一会|一会儿)?$/.test(value)
    || /^一直聊(天)?$/.test(value);
}

function setContinuousUi(active) {
  elements.quickTalk.classList.toggle('continuous', active);
  elements.quickMic.classList.toggle('continuous', active);
  if (active) {
    elements.quickMic.title = '结束持续对话';
  } else {
    elements.quickMic.title = '点击说话';
  }
}

async function beginContinuousVoice() {
  if (continuousVoiceActive) return;
  if (!appState.hasApiKey) {
    setQuickStatus('先在设置里连接 DeepSeek，才能持续对话。', 'error');
    return;
  }
  if (!navigator.mediaDevices?.getUserMedia) {
    setQuickStatus('这台机器没有可用的麦克风。', 'error');
    return;
  }
  if (life.localWake) {
    try { await window.pet.pauseLocalWake(); } catch { /* local wake is optional */ }
  }
  if (hotwordActive) stopHotword(true, false);
  continuousVoiceActive = true;
  setContinuousUi(true);
  setQuickStatus('持续对话中：说完会自动接着听，再点麦克风结束。');
  await startVoiceInput();
}

function stopContinuousVoice(reason = 'manual') {
  if (!continuousVoiceActive) return;
  continuousVoiceActive = false;
  clearTimeout(continuousResumeTimer);
  continuousResumeTimer = null;
  if (isRecording) stopVoiceInput(true);
  cancelSpeechSession();
  if (chatStreamActive) window.pet.abortChatStream().catch(() => {});
  stopAudio();
  setContinuousUi(false);
  setQuickStatus('');
  if (reason === 'manual' || reason === 'voice') {
    showSpeech('好，先聊到这。', 2600);
  }
  if (life.localWake) {
    window.pet.resumeLocalWake().catch(() => {});
  }
}

function updateLocalWakeStatus(text, isError = false) {
  if (!elements.localWakeStatus) return;
  elements.localWakeStatus.textContent = text;
  elements.localWakeStatus.classList.toggle('error', Boolean(isError));
}

async function setLocalWakeMode(value) {
  const enabled = Boolean(value);
  if (enabled && continuousVoiceActive) {
    if (elements.localWakeEnabled) elements.localWakeEnabled.checked = false;
    updateLocalWakeStatus('先结束持续对话，再开启本地唤醒。', true);
    return false;
  }
  if (enabled) {
    if (hotwordActive) stopHotword(true, false);
    if (elements.localWakeEnabled) elements.localWakeEnabled.checked = true;
    const result = await window.pet.setLocalWake(true).catch(() => ({ ok: false }));
    if (!result?.ok) {
      life.localWake = false;
      saveLife();
      if (elements.localWakeEnabled) elements.localWakeEnabled.checked = false;
      updateLocalWakeStatus('本地唤醒启动失败，检查 Vosk 离线唤醒组件。', true);
      return false;
    }
    life.localWake = true;
    saveLife();
    updateLocalWakeStatus('本地待命中：喊“大肥鱼”开始持续对话，待机音频不上传。');
    return true;
  }
  life.localWake = false;
  saveLife();
  if (elements.localWakeEnabled) elements.localWakeEnabled.checked = false;
  await window.pet.setLocalWake(false).catch(() => {});
  updateLocalWakeStatus('本地唤醒已关闭。');
  return false;
}

function scheduleContinuousListening(delay = 300) {
  if (!continuousVoiceActive) return;
  clearTimeout(continuousResumeTimer);
  continuousResumeTimer = setTimeout(() => {
    if (!continuousVoiceActive) return;
    if (!appState.hasApiKey) {
      stopContinuousVoice('error');
      setQuickStatus('连接 DeepSeek 后才能持续对话。', 'error');
      return;
    }
    if (isRecording || quickBusy) {
      scheduleContinuousListening(400);
      return;
    }
    startVoiceInput();
  }, delay);
}

function scheduleContinuousAfterReply(delay = 250) {
  if (!continuousVoiceActive) return;
  clearTimeout(continuousResumeTimer);
  const startedAt = performance.now();
  const wait = () => {
    if (!continuousVoiceActive) return;
    if ((speechPendingCount > 0 || audioPlayer || voiceReplyActive || chatStreamActive || speechQueue.length > 0) && performance.now() - startedAt < 45000) {
      continuousResumeTimer = setTimeout(wait, 200);
      return;
    }
    if (performance.now() - startedAt < 350) {
      continuousResumeTimer = setTimeout(wait, 150);
      return;
    }
    scheduleContinuousListening(250);
  };
  continuousResumeTimer = setTimeout(wait, delay);
}

// Use audio duration so a delayed renderer callback cannot end a sentence.
function createVoiceDetector(rate) {
  let noise = 0.002, elapsed = 0, lastVoice = 0, voiced = 0, started = false;
  return samples => {
    const duration = samples.length / rate;
    elapsed += duration;
    let sum = 0;
    for (const sample of samples) sum += sample * sample;
    const rms = Math.sqrt(sum / Math.max(1, samples.length));
    const threshold = Math.max(0.0045, Math.min(0.012, noise * 2.6));
    if (rms > (started ? threshold * 0.72 : threshold)) {
      lastVoice = elapsed;
      voiced += duration;
      if (!started && voiced >= 0.1) {
        started = true;
        return 'start';
      }
    } else {
      voiced = 0;
      if (!started) noise += (rms - noise) * 0.12;
    }
    if (started && elapsed - lastVoice >= 1.35) return 'finish';
    if (!started && elapsed >= 12) return 'empty';
    return 'wait';
  };
}

// Only boost quiet utterances. Never amplify silence or clip peaks.
function levelVoice(samples) {
  let peak = 0;
  for (const value of samples) peak = Math.max(peak, Math.abs(value));
  if (peak < 0.005 || peak >= 0.65) return samples;
  const gain = Math.min(4, 0.65 / peak);
  for (let i = 0; i < samples.length; i++) samples[i] *= gain;
  return samples;
}

async function startVoiceInput() {
  if (quickBusy) return;
  if (!appState.hasApiKey) {
    setQuickStatus('先在设置里连接 DeepSeek，才能用语音。', 'error');
    return;
  }
  if (!speakReplies) {
    speakReplies = true;
    elements.quickSpeakToggle.classList.add('active');
  }
  if (isRecording) {
    if (!continuousVoiceActive) stopVoiceInput();
    return;
  }
  if (!navigator.mediaDevices?.getUserMedia) {
    setQuickStatus('这台机器没有可用的麦克风。', 'error');
    return;
  }
  if (hotwordActive) hotwordBusy = true;

  // Starting to listen interrupts any reply still playing; the speech pump
  // sees the new session id and stops after the current sentence.
  cancelSpeechSession();

  try {
    stopBargeInMonitor();
    mediaStream = await navigator.mediaDevices.getUserMedia({
      audio: { channelCount: 1, echoCancellation: true, noiseSuppression: true }
    });
    stopAudio();
    audioCtx = new AudioContext();
    if (audioCtx.state === 'suspended') await audioCtx.resume();
    sourceNode = audioCtx.createMediaStreamSource(mediaStream);
    if (typeof audioCtx.createScriptProcessor !== 'function') {
      throw new Error('ScriptProcessor unavailable');
    }
    processor = audioCtx.createScriptProcessor(4096, 1, 1);
    gainNode = audioCtx.createGain();
    gainNode.gain.value = 0;
    recordChunks = [];
    isRecording = true;
    const detector = createVoiceDetector(audioCtx.sampleRate);
    const leadFrames = Math.ceil(0.5 * audioCtx.sampleRate / processor.bufferSize);
    processor.onaudioprocess = (event) => {
      if (!isRecording) return;
      const data = event.inputBuffer.getChannelData(0);
      recordChunks.push(new Float32Array(data));
      const state = detector(data);
      // Retain soft initial consonants and discard a long wait before speech.
      if (state === 'start' && recordChunks.length > leadFrames) recordChunks = recordChunks.slice(-leadFrames);
      if (state === 'finish') {
        stopVoiceInput();
      } else if (state === 'empty') {
        stopVoiceInput(true);
        setQuickStatus('没有听到声音。', 'error');
      }
    };
    sourceNode.connect(processor);
    processor.connect(gainNode);
    gainNode.connect(audioCtx.destination);

    elements.quickTalk.classList.add('recording');
    elements.quickMic.classList.add('recording');
    elements.quickMic.title = continuousVoiceActive ? '结束持续对话' : '点击结束录音';
    setQuickStatus(continuousVoiceActive
      ? '持续对话中，正在听……说完停一下，我会自动接话。'
      : '正在听……说完停一下，我会自动结束。');
    recordTimer = setTimeout(() => {
      if (isRecording) stopVoiceInput();
    }, 60000);
  } catch {
    cleanupAudio();
    isRecording = false;
    if (hotwordActive) hotwordBusy = false;
    elements.quickTalk.classList.remove('recording');
    elements.quickMic.classList.remove('recording');
    if (continuousVoiceActive) {
      stopContinuousVoice('error');
      setQuickStatus('打不开麦克风，检查一下系统权限。', 'error');
      return;
    }
    elements.quickMic.title = '点击说话';
    setQuickStatus('打不开麦克风，检查一下系统权限。', 'error');
  }
}

function stopVoiceInput(discard = false) {
  if (!isRecording) return;
  isRecording = false;
  if (hotwordActive) hotwordBusy = false;
  clearTimeout(recordTimer);
  recordTimer = null;
  const chunks = recordChunks;
  recordChunks = [];
  const sampleRate = audioCtx ? audioCtx.sampleRate : 48000;
  cleanupAudio();
  elements.quickTalk.classList.remove('recording');
  elements.quickMic.classList.remove('recording');
  elements.quickMic.title = continuousVoiceActive ? '结束持续对话' : '点击说话';

  if (discard) {
    setQuickStatus('');
    if (continuousVoiceActive) scheduleContinuousListening(700);
    return;
  }
  if (chunks.length === 0) {
    setQuickStatus('没有录到声音。', 'error');
    if (continuousVoiceActive) scheduleContinuousListening(700);
    return;
  }
  const merged = mergeFloat32(chunks);
  if (merged.length < sampleRate * 0.3) {
    setQuickStatus('说得太短了。', 'error');
    if (continuousVoiceActive) scheduleContinuousListening(700);
    return;
  }
  const downsampled = levelVoice(downsampleBuffer(merged, sampleRate, 16000));
  const wav = encodeWav(downsampled, 16000);
  transcribeAndAsk(bufferToBase64(wav));
}

async function transcribeAndAsk(audioBase64) {
  quickBusy = true;
  setQuickBusy(true);
  setQuickStatus('识别中…');
  startThinking();
  try {
    const result = await window.pet.transcribe(audioBase64);
    if (!result.ok) {
      setQuickStatus(result.error || '没听清，再说一次？', 'error');
      return;
    }
    if (continuousVoiceActive && isContinuousExit(result.text)) {
      stopContinuousVoice('voice');
      return;
    }
    setQuickStatus(`听到：${result.text}`);
    quickBusy = false;
    setQuickBusy(false);
    await askFromQuick(result.text, { voice: true });
  } catch {
    setQuickStatus('识别失败，再试一次？', 'error');
  } finally {
    stopThinking();
    quickBusy = false;
    setQuickBusy(false);
    if (continuousVoiceActive) scheduleContinuousAfterReply();
  }
}

function playAudioResult(result, callbacks = {}) {
  if (!result || !result.ok) return;
  stopAudio();
  clearIdleAction();
  if (elements.petMotion) {
    elements.petMotion.classList.remove('speaking');
    void elements.petMotion.offsetWidth;
    elements.petMotion.classList.add('speaking');
  }
  if (hotwordActive) {
    hotwordChunks = [];
    hotwordSpeaking = false;
  }
  const player = new Audio(`data:${result.mime || 'audio/wav'};base64,${result.audio}`);
  audioPlayer = player;
  player.onended = () => {
    if (audioPlayer === player) audioPlayer = null;
    if (elements.petMotion) elements.petMotion.classList.remove('speaking');
    scheduleIdleAction(2600);
    if (hotwordActive) {
      hotwordChunks = [];
      hotwordSpeaking = false;
    }
    if (typeof callbacks.onEnded === 'function') callbacks.onEnded();
  };
  player.play().catch(() => {
    if (audioPlayer === player) audioPlayer = null;
    if (elements.petMotion) elements.petMotion.classList.remove('speaking');
    scheduleIdleAction(2600);
    if (typeof callbacks.onEnded === 'function') callbacks.onEnded();
  });
  return player;
}

function setVoiceEnabled(value, options = {}) {
  const { persist = true, announce = true } = options;
  speakReplies = Boolean(value);
  if (persist) {
    life.speakReplies = speakReplies;
    saveLife();
  }
  elements.toggleVoice.classList.toggle('active', speakReplies);
  elements.quickSpeakToggle.classList.toggle('active', speakReplies);
  elements.voiceEnabled.checked = speakReplies;
  if (announce) {
    if (speakReplies && appState.voiceEngine !== 'edge' && !appState.hasApiKey) {
      showSpeech('先连接 DeepSeek，我才能真的出声。', 3600);
    } else {
      showSpeech(speakReplies ? '好，我会出声了。' : '好，我安静一点。', 2600);
    }
  }
}

// Splits streamed text into complete sentences. Anything without a
// terminator stays in `rest` until more text arrives or the reply ends.
function extractCompleteSentences(buffer) {
  const sentences = [];
  const pattern = /[^。！？；\n.!?]+(?:[。！？；\n]+|[.!?]+(?=[\s]|$))/g;
  let match;
  let lastIndex = 0;
  while ((match = pattern.exec(buffer)) !== null) {
    sentences.push(match[0].trim());
    lastIndex = pattern.lastIndex;
  }
  return { sentences: sentences.filter(Boolean), rest: buffer.slice(lastIndex) };
}

async function synthesizeSpeech(text) {
  const engine = appState.voiceEngine || 'edge';
  if (engine === 'deepseek' && !appState.hasApiKey) return null;
  try {
    const result = await window.pet.speak({
      text,
      engine,
      voiceId: appState.voiceId || elements.voiceSelect.value || 'stella',
      edgeVoice: appState.edgeVoice || elements.edgeVoice.value || 'zh-CN-XiaoxiaoNeural',
      rate: appState.voiceRate || elements.voiceRate.value || '1.0'
    });
    return result && result.ok ? result : null;
  } catch {
    // 语音失败不阻塞文字回复
    return null;
  }
}

function enqueueSpeechText(text, sessionId) {
  if (!text) return;
  const { sentences, rest } = extractCompleteSentences(text);
  for (const sentence of sentences) speechQueue.push({ text: sentence, sessionId });
  if (rest.trim()) speechQueue.push({ text: rest.trim(), sessionId });
  voiceReplyActive = true;
  pumpSpeechQueue();
}

function enqueueSpeechSentence(sentence, sessionId) {
  const value = String(sentence || '').trim();
  if (!value) return;
  speechQueue.push({ text: value, sessionId });
  voiceReplyActive = true;
  pumpSpeechQueue();
}

// Plays queued sentences in order. While one sentence plays, the next one
// is already being synthesized, so playback rarely stalls between sentences.
async function pumpSpeechQueue() {
  if (speechPumpRunning) return;
  speechPumpRunning = true;
  try {
    let prefetched = null;
    while (speechQueue.length > 0 || prefetched) {
      const item = prefetched ? prefetched.item : speechQueue.shift();
      if (!item) break;
      if (item.sessionId !== speechSessionId) {
        prefetched = null;
        continue;
      }
      const resultPromise = prefetched ? prefetched.promise : synthesizeSpeech(item.text);
      prefetched = null;
      const nextItem = speechQueue.shift();
      if (nextItem && nextItem.sessionId === speechSessionId) {
        prefetched = { item: nextItem, promise: synthesizeSpeech(nextItem.text) };
      } else if (nextItem) {
        // Dropped by a newer session; nothing to prefetch.
      }
      const result = await resultPromise;
      if (item.sessionId !== speechSessionId) continue;
      if (!result) continue;
      speechPendingCount += 1;
      try {
        await new Promise((resolve) => {
          let settled = false;
          const finish = () => {
            if (settled) return;
            settled = true;
            if (speechEndResolver === finish) speechEndResolver = null;
            resolve();
          };
          playAudioResult(result, { onEnded: finish });
          // playAudioResult starts with stopAudio(); attach the completion
          // resolver only after that, otherwise the sentence is cut immediately.
          speechEndResolver = finish;
        });
      } finally {
        speechPendingCount = Math.max(0, speechPendingCount - 1);
        stopBargeInMonitor();
      }
    }
  } finally {
    speechPumpRunning = false;
    if (speechQueue.length === 0 && !audioPlayer) voiceReplyActive = false;
  }
}

function cancelSpeechSession() {
  speechSessionId += 1;
  speechQueue = [];
  stopBargeInMonitor();
  stopAudio();
  voiceReplyActive = false;
  speechPendingCount = 0;
  if (speechEndResolver) {
    const resolve = speechEndResolver;
    speechEndResolver = null;
    resolve();
  }
}

async function speakReply(text, options = {}) {
  if (!text) return;
  if (!speakReplies && !options.force) return;
  cancelSpeechSession();
  const sessionId = speechSessionId;
  enqueueSpeechText(text, sessionId);
}

/* ---------------- 打断（barge-in） ---------------- */

async function startBargeInMonitor() {
  if (bargeInActive || isRecording || hotwordActive) return;
  if (!navigator.mediaDevices?.getUserMedia) return;
  try {
    bargeInStream = await navigator.mediaDevices.getUserMedia({
      audio: { channelCount: 1, echoCancellation: true, noiseSuppression: true }
    });
    bargeInCtx = new AudioContext();
    if (bargeInCtx.state === 'suspended') await bargeInCtx.resume();
    bargeInSource = bargeInCtx.createMediaStreamSource(bargeInStream);
    if (typeof bargeInCtx.createScriptProcessor !== 'function') {
      throw new Error('ScriptProcessor unavailable');
    }
    bargeInProcessor = bargeInCtx.createScriptProcessor(4096, 1, 1);
    bargeInGain = bargeInCtx.createGain();
    bargeInGain.gain.value = 0;
    bargeInActive = true;
    bargeInLoudSince = 0;
    bargeInStartedAt = performance.now();
    bargeInProcessor.onaudioprocess = (event) => {
      if (!bargeInActive) return;
      // Ignore the first half second: playback onset can leak into the mic.
      if (performance.now() - bargeInStartedAt < 500) return;
      const data = event.inputBuffer.getChannelData(0);
      let sum = 0;
      for (let index = 0; index < data.length; index += 4) sum += data[index] * data[index];
      const rms = Math.sqrt(sum / Math.max(1, data.length / 4));
      const now = performance.now();
      // Higher than the recording threshold: the speaker itself is loud.
      if (rms > 0.035) {
        if (!bargeInLoudSince) {
          bargeInLoudSince = now;
          return;
        }
        if (now - bargeInLoudSince > 400) onBargeIn();
      } else {
        bargeInLoudSince = 0;
      }
    };
    bargeInSource.connect(bargeInProcessor);
    bargeInProcessor.connect(bargeInGain);
    bargeInGain.connect(bargeInCtx.destination);
  } catch {
    stopBargeInMonitor();
  }
}

function stopBargeInMonitor() {
  if (bargeInProcessor) {
    bargeInProcessor.onaudioprocess = null;
    try { bargeInProcessor.disconnect(); } catch { /* ignore */ }
    bargeInProcessor = null;
  }
  if (bargeInSource) {
    try { bargeInSource.disconnect(); } catch { /* ignore */ }
    bargeInSource = null;
  }
  if (bargeInGain) {
    try { bargeInGain.disconnect(); } catch { /* ignore */ }
    bargeInGain = null;
  }
  if (bargeInStream) {
    bargeInStream.getTracks().forEach((track) => track.stop());
    bargeInStream = null;
  }
  if (bargeInCtx) {
    bargeInCtx.close().catch(() => {});
    bargeInCtx = null;
  }
  bargeInActive = false;
  bargeInLoudSince = 0;
}

function onBargeIn() {
  if (!bargeInActive && !audioPlayer && !voiceReplyActive) return;
  stopBargeInMonitor();
  cancelSpeechSession();
  setQuickStatus('好的，你说。');
  if (continuousVoiceActive) {
    scheduleContinuousListening(150);
  } else if (!isRecording) {
    startVoiceInput();
  }
}

/* ---------------- 待命听“大肥鱼” ---------------- */

let lastHotwordErrorAt = 0;

function cleanupHotword() {
  if (hotwordProcessor) {
    hotwordProcessor.onaudioprocess = null;
    try { hotwordProcessor.disconnect(); } catch { /* ignore */ }
    hotwordProcessor = null;
  }
  if (hotwordSource) {
    try { hotwordSource.disconnect(); } catch { /* ignore */ }
    hotwordSource = null;
  }
  if (hotwordGain) {
    try { hotwordGain.disconnect(); } catch { /* ignore */ }
    hotwordGain = null;
  }
  if (hotwordStream) {
    hotwordStream.getTracks().forEach((track) => track.stop());
    hotwordStream = null;
  }
  if (hotwordCtx) {
    hotwordCtx.close().catch(() => {});
    hotwordCtx = null;
  }
  hotwordChunks = [];
  hotwordSpeaking = false;
}

function updateHotwordSetting(text, isError = false) {
  if (elements.hotwordStatus) {
    elements.hotwordStatus.textContent = text;
    elements.hotwordStatus.classList.toggle('error', isError);
  }
  if (elements.hotwordEnabled) elements.hotwordEnabled.checked = hotwordActive;
}

async function startHotword() {
  if (life.localWake) {
    showSpeech('本地唤醒已开启，喊“鲸小深”就行。', 2600);
    return;
  }
  if (hotwordActive || hotwordStarting) return;
  if (!appState.hasApiKey) {
    setQuickStatus('先在设置里连接 DeepSeek，才能待命。', 'error');
    updateHotwordSetting('先保存 API Key，才能待命。', true);
    showSpeech('先连接 DeepSeek，我才能一直听着。', 3800);
    return;
  }
  if (!navigator.mediaDevices?.getUserMedia) {
    updateHotwordSetting('这台机器没有可用的麦克风。', true);
    showSpeech('这台机器没有可用的麦克风。', 3600);
    return;
  }
  if (busy || quickBusy) {
    updateHotwordSetting('等我这一句说完。', true);
    showSpeech('等我这一句说完。', 2800);
    return;
  }
  if (isRecording) stopVoiceInput(true);

  hotwordStarting = true;
  try {
    hotwordStream = await navigator.mediaDevices.getUserMedia({
      audio: { channelCount: 1, echoCancellation: true, noiseSuppression: true }
    });
    if (document.hidden) {
      cleanupHotword();
      return;
    }
    hotwordCtx = new AudioContext();
    if (hotwordCtx.state === 'suspended') await hotwordCtx.resume();
    hotwordSource = hotwordCtx.createMediaStreamSource(hotwordStream);
    if (typeof hotwordCtx.createScriptProcessor !== 'function') {
      throw new Error('ScriptProcessor unavailable');
    }
    hotwordProcessor = hotwordCtx.createScriptProcessor(4096, 1, 1);
    hotwordGain = hotwordCtx.createGain();
    hotwordGain.gain.value = 0;
    hotwordChunks = [];
    hotwordSpeaking = false;
    hotwordBusy = false;
    hotwordProcessor.onaudioprocess = onHotwordAudio;
    hotwordSource.connect(hotwordProcessor);
    hotwordProcessor.connect(hotwordGain);
    hotwordGain.connect(hotwordCtx.destination);

    hotwordActive = true;
    life.hotword = true;
    life.hotwordHinted = true;
    life.wakeOnLaunch = true;
    saveLife();
    lastHotwordHeard = '';
    hotwordNoiseFloor = 0.006;
    hotwordThreshold = computeHotwordThreshold();
    hotwordCalibratingUntil = performance.now() + 1100;
    elements.hotwordBadge.textContent = '待命';
    document.body.classList.add('pet-listening');
    elements.toggleHotword.classList.add('listening');
    elements.toggleHotword.title = '停止待命';
    elements.hotwordBadge.classList.remove('is-hidden');
    elements.quickMic.disabled = quickBusy;
    if (!speakReplies) {
      speakReplies = true;
      elements.quickSpeakToggle.classList.add('active');
    }
    updateHotwordSetting('待命中：喊“鲸小深”或“小深”就行。');
    showSpeech('待命中：喊我“鲸小深”或“小深”就行。', 4200);
    if (!elements.quickTalk.classList.contains('is-hidden')) {
      setQuickStatus('待命中：喊“鲸小深”或“小深”，也可以按 Ctrl+Alt+V 直接说话。');
    }
  } catch {
    cleanupHotword();
    hotwordActive = false;
    life.hotword = false;
    saveLife();
    document.body.classList.remove('pet-listening');
    elements.toggleHotword.classList.remove('listening');
    elements.toggleHotword.title = '待命听“鲸小深”';
    elements.hotwordBadge.classList.add('is-hidden');
    elements.quickMic.disabled = quickBusy;
    updateHotwordSetting('打不开麦克风，检查一下系统权限。', true);
    setQuickStatus('打不开麦克风，检查一下系统权限。', 'error');
    showSpeech('打不开麦克风，检查一下系统权限。', 3600);
  } finally {
    hotwordStarting = false;
  }
}

function stopHotword(silent = false, remember = true) {
  if (!hotwordActive && !hotwordStream) return;
  hotwordActive = false;
  hotwordBusy = false;
  pendingWakeCommand = false;
  clearTimeout(wakeCommandTimer);
  if (remember) {
    life.hotword = false;
    life.wakeOnLaunch = false;
    saveLife();
  }
  document.body.classList.remove('pet-listening');
  cleanupHotword();
  elements.toggleHotword.classList.remove('listening');
  elements.toggleHotword.title = '待命听“鲸小深”';
  elements.hotwordBadge.classList.add('is-hidden');
  elements.quickMic.disabled = quickBusy;
  updateHotwordSetting(remember ? '待命已关闭。' : '已暂停待命（隐藏到托盘）。');
  if (!silent) showSpeech('好，不听了。', 2200);
  if (!elements.quickTalk.classList.contains('is-hidden')) setQuickStatus('');
}

function onHotwordAudio(event) {
  if (!hotwordActive || hotwordBusy || audioPlayer) return;
  const data = event.inputBuffer.getChannelData(0);
  let sum = 0;
  for (let index = 0; index < data.length; index += 4) sum += data[index] * data[index];
  const rms = Math.sqrt(sum / Math.max(1, data.length / 4));
  const now = performance.now();

  if (now < hotwordCalibratingUntil) {
    hotwordNoiseFloor = hotwordNoiseFloor * 0.97 + Math.min(rms, 0.08) * 0.03;
    hotwordThreshold = computeHotwordThreshold();
    return;
  }

  if (!hotwordSpeaking) {
    hotwordNoiseFloor = hotwordNoiseFloor * 0.985 + Math.min(rms, 0.08) * 0.015;
    hotwordThreshold = computeHotwordThreshold();
  }

  if (rms > hotwordThreshold) {
    if (!hotwordSpeaking) {
      hotwordSpeaking = true;
      hotwordStartedAt = now;
      hotwordChunks = [];
    }
    hotwordLastVoiceAt = now;
    hotwordChunks.push(new Float32Array(data));
    if (now - hotwordStartedAt > 12000) finishHotwordSegment();
    return;
  }

  if (!hotwordSpeaking) return;
  hotwordChunks.push(new Float32Array(data));
  if (now - hotwordLastVoiceAt > 800) finishHotwordSegment();
}

function finishHotwordSegment() {
  if (!hotwordActive || !hotwordSpeaking) return;
  hotwordSpeaking = false;
  const chunks = hotwordChunks;
  hotwordChunks = [];
  if (!chunks.length || !hotwordCtx) return;
  const sampleRate = hotwordCtx.sampleRate;
  const merged = mergeFloat32(chunks);
  if (merged.length < sampleRate * 0.5) return;
  const downsampled = downsampleBuffer(merged, sampleRate, 16000);
  const wav = encodeWav(downsampled, 16000);
  processHotwordSegment(bufferToBase64(wav));
}

function handleHotwordText(text) {
  const raw = String(text || '').trim();
  if (!raw) return null;
  const match = raw.match(/^(?:嘿|嗨|喂)?\s*(?:鲸小深|小深|大肥鱼|大肥魚|鲸小鲸)[\s，,。.!！?？]*/);
  if (!match) return null;
  const command = raw.slice(match[0].length).trim();
  if (!command) {
    pendingWakeCommand = true;
    clearTimeout(wakeCommandTimer);
    wakeCommandTimer = setTimeout(() => { pendingWakeCommand = false; }, 15000);
    openQuickTalk();
    setQuickStatus('我在，直接说下一句。');
    updateHotwordSetting('已唤醒，等你说下一句。');
    showSpeech('我在。', 1800);
    return null;
  }
  pendingWakeCommand = false;
  clearTimeout(wakeCommandTimer);
  if (isContinuousStart(command)) {
    openQuickTalk().then(() => beginContinuousVoice()).then(() => {
      updateHotwordSetting('持续对话中，再喊“结束对话”或点麦克风结束。');
    }).catch(() => {});
    return null;
  }
  openQuickTalk();
  return askFromQuick(command, { voice: true });
}

async function processHotwordSegment(audioBase64) {
  if (!hotwordActive || hotwordBusy) return;
  hotwordBusy = true;
  if (elements.hotwordBadge) elements.hotwordBadge.textContent = '识别中';
  try {
    const result = await window.pet.transcribe(audioBase64);
    if (!hotwordActive) return;
    if (!result.ok) {
      const failure = String(result.error || '');
      if (failure.includes('没有听清') || failure.includes('录音太短')) {
        updateHotwordSetting('听到了声音，但没听出名字。');
        return;
      }
      updateHotwordSetting(`识别失败：${failure || '检查 Key 或网络。'}`, true);
      if (Date.now() - lastHotwordErrorAt > 60000) {
        lastHotwordErrorAt = Date.now();
        showSpeech('待命有点听不清，检查一下 Key 或网络。', 3600);
      }
      return;
    }
    if (!result.text) {
      updateHotwordSetting('听到了声音，但没识别出内容。', true);
      return;
    }
    if (pendingWakeCommand) {
      pendingWakeCommand = false;
      clearTimeout(wakeCommandTimer);
      const command = result.text.trim();
      if (command) {
        updateHotwordSetting(`上次听到：${command.slice(0, 60)}`);
        lastHotwordHeard = command.slice(0, 60);
        if (isContinuousStart(command)) {
          await openQuickTalk();
          await beginContinuousVoice();
          updateHotwordSetting('持续对话中，再喊“结束对话”或点麦克风结束。');
          return;
        }
        openQuickTalk();
        await askFromQuick(command, { voice: true });
      }
      return;
    }
    updateHotwordSetting(`上次听到：${result.text.slice(0, 60)}`);
    lastHotwordHeard = result.text.slice(0, 60);
    const pending = handleHotwordText(result.text);
    if (pending) await pending;
  } catch {
    // 识别失败时保持待命
  } finally {
    hotwordBusy = false;
    if (hotwordActive && elements.hotwordBadge) elements.hotwordBadge.textContent = '待命';
  }
}

async function toggleHotword() {
  if (hotwordStarting) return;
  if (hotwordActive) stopHotword();
  else await startHotword();
}

/* ---------------- 今日便签 ---------------- */

function renderTasks() {
  elements.taskList.replaceChildren();
  const ordered = [...life.tasks].sort((a, b) => {
    if (a.done !== b.done) return a.done ? 1 : -1;
    if (a.dueAt && b.dueAt) return a.dueAt - b.dueAt;
    if (a.dueAt) return -1;
    if (b.dueAt) return 1;
    return 0;
  });
  for (const task of ordered) {
    const item = document.createElement('li');
    item.className = `task-item${task.done ? ' done' : ''}`;
    item.dataset.id = task.id;

    const check = document.createElement('button');
    check.type = 'button';
    check.className = 'task-check';
    check.setAttribute('aria-label', task.done ? '标记为未完成' : '标记为完成');
    check.addEventListener('click', (event) => {
      event.stopPropagation();
      toggleTask(task.id);
    });

    const text = document.createElement('span');
    text.className = 'task-text';
    text.textContent = task.text;

    const remove = document.createElement('button');
    remove.type = 'button';
    remove.className = 'task-delete';
    remove.textContent = '×';
    remove.setAttribute('aria-label', '删除待办');
    remove.addEventListener('click', (event) => {
      event.stopPropagation();
      deleteTask(task.id);
    });

    item.append(check, text, remove);
    if (task.dueAt) {
      const time = document.createElement('span');
      time.className = 'task-time';
      time.textContent = formatTaskDue(task.dueAt);
      if (!task.done && task.dueAt < Date.now()) time.classList.add('overdue');
      item.appendChild(time);
    }
    if (task.done) {
      const stamp = document.createElement('span');
      stamp.className = 'task-stamp';
      stamp.textContent = '完成';
      item.appendChild(stamp);
    }
    elements.taskList.appendChild(item);
  }
  elements.deskEmpty.classList.toggle('is-hidden', life.tasks.length > 0);
}

function addTask(text) {
  const raw = String(text || '').trim().slice(0, 120);
  if (!raw) return null;
  const schedule = parseSchedule(raw);
  const task = {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    text: schedule ? schedule.text : raw,
    done: false,
    createdAt: Date.now(),
    dueAt: schedule ? schedule.dueAt : 0
  };
  life.tasks.push(task);
  saveLife();
  renderTasks();
  lastInteraction = Date.now();
  if (task.dueAt) attachTaskReminder(task);
  return task;
}

function addTaskFromInput() {
  const time = elements.taskTime.value;
  const text = elements.taskInput.value.trim();
  const task = addTask(time ? `${time} ${text}` : text);
  if (task) requestSession.noteTask(task);
  if (task) {
    elements.taskInput.value = '';
    elements.taskTime.value = '';
    elements.taskInput.focus();
    showDeskStatus(task.dueAt ? `已加到 ${formatTaskDue(task.dueAt)}` : line('taskAdded'));
  }
}

function toggleTask(id) {
  const task = life.tasks.find((entry) => entry.id === id);
  if (!task) return;
  task.done = !task.done;
  if (task.done) {
    life.totalDone += 1;
    clearTaskReminder(task);
  } else if (task.dueAt) {
    attachTaskReminder(task);
  }
  saveLife();
  renderTasks();
  lastInteraction = Date.now();
  if (task.done) showDeskStatus(line('taskDone'));
}

function deleteTask(id) {
  const task = life.tasks.find((entry) => entry.id === id);
  if (task) clearTaskReminder(task);
  life.tasks = life.tasks.filter((entry) => entry.id !== id);
  saveLife();
  renderTasks();
  lastInteraction = Date.now();
}

function wrapUp() {
  clearTimeout(onboardTimer);
  const total = life.tasks.length;
  const done = life.tasks.filter((task) => task.done).length;
  const left = total - done;
  life.lastWrap = todayKey();
  saveLife(true);
  closeDesk();
  setMode('rest');
  const text = left > 0
    ? `今天完成 ${done} 件，还剩 ${left} 件。剩下的明天再说？`
    : (total > 0 ? `今天 ${done} 件都做完了，收工吧。` : line('wrap'));
  showSpeech(text, 6200);
  lastInteraction = Date.now();
}

/* ---------------- 专注 ---------------- */

function formatFocus(seconds) {
  const safe = Math.max(0, seconds);
  return `${Math.floor(safe / 60)}:${String(safe % 60).padStart(2, '0')}`;
}

function tickFocus() {
  if (!focusEndsAt) return;
  const remaining = Math.ceil((focusEndsAt - Date.now()) / 1000);
  elements.focusTime.textContent = formatFocus(remaining);
  if (remaining <= 0) endFocus(false);
}

function startFocus(minutes = 45) {
  clearTimeout(onboardTimer);
  if (focusEndsAt) return;
  focusEndsAt = Date.now() + minutes * 60 * 1000;
  requestSession.noteFocus(focusEndsAt);
  breakUntil = 0;
  elements.focusChip.classList.remove('is-hidden');
  elements.startFocus.disabled = true;
  elements.startFocus.textContent = '专注中…';
  setMode('focus');
  closeDesk();
  showSpeech(line('focusStart'), 4200);
  tickFocus();
  clearInterval(focusTimer);
  focusTimer = setInterval(tickFocus, 1000);
  lastInteraction = Date.now();
}

function endFocus(stopped = true) {
  if (!focusEndsAt) return;
  clearInterval(focusTimer);
  focusTimer = null;
  focusEndsAt = 0;
  requestSession.noteFocus(0);
  breakUntil = Date.now() + 5 * 60 * 1000;
  elements.focusChip.classList.add('is-hidden');
  elements.startFocus.disabled = false;
  elements.startFocus.textContent = '专注 45 分钟';
  setMode('rest');
  if (!stopped && !isQuietTime()) notifyDesktop('专注结束', '起来活动一下，喝口水。');
  if (stopped || !isQuietTime()) showSpeech(stopped ? '好，先到这里。' : line('focusEnd'), 4800);
  if (!stopped) rememberWhale('一起完成专注');
  if (!stopped) playSprayAction();
  flushDeferredReminders();
  lastInteraction = Date.now();
}

/* ---------------- 状态 ---------------- */

function computeMode() {
  if (sleeping) return 'sleep';
  if (focusEndsAt) return 'focus';
  const now = new Date();
  const hour = now.getHours();
  if (hour >= 23 || hour < 6) return 'night';
  if (life.lastWrap === todayKey(now) || breakUntil > Date.now()) return 'rest';
  if (hour >= 9 && hour < 18) return 'work';
  return 'rest';
}

function setMode(next) {
  mode = next;
  elements.petCharacter.classList.remove('mode-work', 'mode-rest', 'mode-night', 'mode-focus');
  if (next !== 'sleep') elements.petCharacter.classList.add(`mode-${next}`);
  elements.modeBadge.textContent = MODE_TEXT[next] || '工作中';
}

function refreshMode() {
  if (focusEndsAt) {
    if (mode !== 'focus') setMode('focus');
    return;
  }
  if (sleeping) return;
  const next = computeMode();
  if (next !== mode) setMode(next);
}

function goToSleep(silent = false) {
  if (sleeping || focusEndsAt) return;
  if (continuousVoiceActive) stopContinuousVoice('sleep');
  sleeping = true;
  sleepStartedAt = Date.now();
  stopThinking();
  stopWorkingAnimation();
  exitWalk();
  clearIdleAction();
  elements.petMotion.classList.remove('speaking');
  elements.petCharacter.classList.add('sleeping');
  setMode('sleep');
  resetGaze();
  // 先打个哈欠再进入睡觉循环；哈欠中途被叫醒则 wakeUp 接管
  const yawning = playPetAnimation('yawn', {
    onDone: () => {
      if (sleeping) playPetAnimation('sleep', { hold: true });
    }
  });
  if (!yawning) playPetAnimation('sleep', { hold: true });
  if (!silent) showSpeech(line('sleep'), 2800);
}

function wakeUp(silent = false) {
  if (!sleeping) return;
  const sleptMs = Date.now() - sleepStartedAt;
  sleeping = false;
  elements.petCharacter.classList.remove('sleeping');
  stopPetAnimation(false);
  setMode(computeMode());
  lastInteraction = Date.now();
  // 睡够一会儿被叫醒，先伸个懒腰；刚睡下就被戳醒/系统静默唤醒不伸，
  // 免得 toggling 时每次都等三秒
  if (!silent && sleptMs > 20000 && !document.hidden &&
      playPetAnimation('stretch', {
        onDone: () => {
          scheduleIdleAction(2600);
          startWorkingAnimation();
        }
      })) {
    // stretch 播完后由 onDone 收尾
  } else {
    scheduleIdleAction(2600);
    startWorkingAnimation();
  }
  if (!silent) showSpeech(line('wake'), 3200);
}

/* ---------------- 视线 ---------------- */

function resetGaze() {
  elements.petLook.style.setProperty('--look-x', '0deg');
  elements.petLook.style.setProperty('--look-y', '0deg');
  elements.petLook.style.setProperty('--look-shift-x', '0px');
  elements.petLook.style.setProperty('--look-shift-y', '0px');
  elements.petCharacter.classList.remove('notice');
}

function updateGaze(point) {
  lastCursor = point;
  if (!point) {
    resetGaze();
    return;
  }

  const rect = elements.petCharacter.getBoundingClientRect();
  const centerX = rect.left + rect.width * 0.5;
  const centerY = rect.top + rect.height * 0.38;
  const dx = point.x - centerX;
  const dy = point.y - centerY;
  const distance = Math.hypot(dx, dy);

  if (sleeping) {
    resetGaze();
    if (distance < 130) wakeUp();
    return;
  }

  if (dragging || petting) {
    resetGaze();
    return;
  }

  if (Date.now() < idleLookUntil) return;

  if (distance > 360) {
    resetGaze();
    return;
  }

  const rotateX = clamp(dx / 55, -2.6, 2.6);
  const rotateY = clamp(-dy / 75, -1.6, 1.6);
  const shiftX = clamp(dx / 120, -2.4, 2.4);
  const shiftY = clamp(dy / 160, -1.6, 1.6);
  elements.petLook.style.setProperty('--look-x', `${rotateX.toFixed(2)}deg`);
  elements.petLook.style.setProperty('--look-y', `${rotateY.toFixed(2)}deg`);
  elements.petLook.style.setProperty('--look-shift-x', `${shiftX.toFixed(2)}px`);
  elements.petLook.style.setProperty('--look-shift-y', `${shiftY.toFixed(2)}px`);
  elements.petCharacter.classList.toggle('notice', distance < 170);
}

function lookAround() {
  if (sleeping || dragging) return;
  idleLookUntil = Date.now() + 1700;
  elements.petLook.style.setProperty('--look-x', `${(Math.random() * 2 - 1) * 2.2}deg`);
  elements.petLook.style.setProperty('--look-y', `${(Math.random() * 2 - 1) * 1.2}deg`);
  setTimeout(() => {
    if (Date.now() >= idleLookUntil) {
      idleLookUntil = 0;
      resetGaze();
    }
  }, 1800);
}

/* ---------------- 闲置与主动 ---------------- */

function oneShotClass(name, duration) {
  elements.petCharacter.classList.remove(name);
  void elements.petCharacter.offsetWidth;
  elements.petCharacter.classList.add(name);
  setTimeout(() => elements.petCharacter.classList.remove(name), duration);
}

function canProactive() {
  const today = todayKey();
  if (life.proactiveDate !== today) {
    life.proactiveDate = today;
    life.proactiveCount = 0;
  }
  return life.proactiveCount < 6;
}

function noteProactive() {
  canProactive();
  life.proactiveCount += 1;
  saveLife();
}

function idleAction() {
  if (!canIdleAction()) return;
  if (sleeping || dragging || petting || document.hidden || isPanelOpen()) return;
  if (Date.now() - lastInteraction < 12000) return;

  const roll = Math.random();
  if (roll < 0.3) {
    lookAround();
  } else if (roll < 0.5) {
    oneShotClass('grooming', 1150);
  } else if (roll < 0.64) {
    oneShotClass('grooming', 900);
    showIdleSpeech('哈啊……', 2200);
  } else if (roll < 0.78 && canProactive()) {
    noteProactive();
    showIdleSpeech(line('idle'), 3800);
  }
}

function scheduleIdle() {
  clearTimeout(idleTimer);
  idleTimer = setTimeout(() => {
    idleAction();
    scheduleIdle();
  }, 18000 + Math.random() * 22000);
}

function morningBrief() {
  const pending = life.tasks.filter((task) => !task.done);
  if (pending.length > 0) {
    showDesk();
    showDeskStatus(`早。今天 ${pending.length} 件，先做哪件？`);
    return;
  }
  showIdleSpeech(line('emptyDay'), 6000);
}

function checkRituals() {
  if (isQuietTime()) return;
  if (document.hidden || isPanelOpen()) return;
  const now = new Date();
  const today = todayKey(now);
  const hour = now.getHours();

  if (hour >= 6 && hour < 11 && life.lastBrief !== today) {
    life.lastBrief = today;
    saveLife();
    morningBrief();
  } else if (hour >= 18 && hour < 23 && life.lastWrap !== today) {
    life.lastWrap = today;
    saveLife();
    if (!focusEndsAt) showIdleSpeech(line('evening'), 5200);
  } else if ((hour >= 23 || hour < 5) && life.lastNight !== today) {
    life.lastNight = today;
    saveLife();
    if (!focusEndsAt) showIdleSpeech(line('late'), 4200);
  }
}

function checkTaskReminder() {
  if (isQuietTime()) return;
  if (life.notifications === false) return;
  const pending = life.tasks.filter((task) => !task.done);
  if (!pending.length) return;
  const now = new Date();
  const hour = now.getHours();
  if (hour !== 10 && hour !== 18) return;
  const key = `${todayKey(now)}-${hour}`;
  if (life.lastTaskReminder === key) return;
  life.lastTaskReminder = key;
  saveLife();
  const preview = pending.slice(0, 3).map((task) => task.text).join('；');
  const suffix = pending.length > 3 ? ' 等' : '';
  notifyDesktop('待办提醒', `还有 ${pending.length} 件：${preview}${suffix}`);
}

function tickLife() {
  if (document.hidden) return;
  checkTaskReminder();
  if (!sleeping && !focusEndsAt && !isPanelOpen()) {
    const hour = new Date().getHours();
    const limit = (hour >= 23 || hour < 6) ? 70000 : 180000;
    if (Date.now() - lastInteraction > limit) goToSleep(isQuietTime());
  }
  if (!sleeping) refreshMode();
}

function scheduleBlink() {
  clearTimeout(blinkTimer);
  blinkTimer = setTimeout(() => {
    if (!sleeping && !document.hidden && !petting) {
      blink();
      if (Math.random() < 0.12) setTimeout(blink, 170);
    }
    scheduleBlink();
  }, 2500 + Math.random() * 4200);
}

function blink() {
  elements.petCharacter.classList.add('blinking');
  setTimeout(() => elements.petCharacter.classList.remove('blinking'), 150);
}

/* ---------------- 活感：待机小动作 ---------------- */

const IDLE_ACTIONS = [
  { name: 'dive', duration: 2300, weight: 2, modes: ['rest'] },
  { name: 'sonar', duration: 1900, weight: 1, modes: ['rest','night'] },
  { name: 'sway', duration: 2800, weight: 3 },
  { name: 'tilt', duration: 2200, weight: 2, modes: ['work', 'rest', 'night', 'focus'] },
  { name: 'peek', duration: 2000, weight: 2 },
  { name: 'stretch', duration: 2400, weight: 2, modes: ['work', 'rest'] },
  { name: 'hop', duration: 760, weight: 2, modes: ['rest'] },
  { name: 'hum', duration: 2600, weight: 2, modes: ['work', 'rest'], emote: '♪' },
  { name: 'think', duration: 2600, weight: 2, modes: ['work', 'focus'], emote: '?' },
  { name: 'happy', duration: 1500, weight: 2, modes: ['rest'], emote: '♥' },
  { name: 'dozey', duration: 3000, weight: 3, modes: ['night', 'rest'], emote: 'z' },
  { name: 'bounce', duration: 1100, weight: 2, modes: ['rest', 'work'], emote: '♪' },
  { name: 'spin', duration: 1200, weight: 1, modes: ['rest'], emote: '✦' },
  { name: 'shake', duration: 900, weight: 1, modes: ['work', 'focus'], emote: '!' },
  { name: 'lean', duration: 2000, weight: 2, modes: ['work', 'rest'], emote: '~' },
  { name: 'nod', duration: 1100, weight: 1, modes: ['work', 'focus'], emote: '!' },
  { name: 'wiggle', duration: 1600, weight: 1, modes: ['rest'], emote: '♪' },
  { name: 'derived', duration: 3600, weight: 2, modes: ['rest'], video: 'derived' },
  { name: 'spray', duration: 3400, weight: 2, modes: ['rest'], video: 'spray' }
];

const IDLE_CLASSES = IDLE_ACTIONS.map((action) => `alive-${action.name}`);
const EMOTE_COLORS = { '♪': '#8fe7ff', '♥': '#ff9ac8', '?': '#ffd479', 'z': '#8fc7ff', '✦': '#ffe9a8', '!': '#ffd479', '~': '#8fe7ff' };

function clearIdleAction() {
  clearTimeout(actionTimer);
  actionTimer = null;
  if (elements.petMotion) elements.petMotion.classList.remove(...IDLE_CLASSES);
}

function showEmote(symbol) {
  if (!symbol || !elements.petEmote) return;
  clearTimeout(emoteTimer);
  elements.petEmote.textContent = symbol;
  elements.petEmote.style.color = EMOTE_COLORS[symbol] || '#9fe8ff';
  elements.petEmote.classList.remove('show');
  void elements.petEmote.offsetWidth;
  elements.petEmote.classList.add('show');
  emoteTimer = setTimeout(() => elements.petEmote.classList.remove('show'), 1750);
}

function playIdleMotion(name, emote) {
  if (!elements.petMotion) return;
  clearIdleAction();
  elements.petMotion.classList.add(`alive-${name}`);
  const action = IDLE_ACTIONS.find((entry) => entry.name === name);
  actionTimer = setTimeout(() => {
    elements.petMotion.classList.remove(`alive-${name}`);
    actionTimer = null;
  }, (action?.duration || 1600) + 120);
  if (emote) showEmote(emote);
  lastIdleAction = name;
}

const PET_ANIMATIONS = {
  swim: { src: '../assets/anim-v0.1/swim.webm', loop: true, playMs: 3920, scale: 1.305 },
  wave: { src: '../assets/anim-v0.1/wave.webm', loop: false, playMs: 3330, scale: 1.305 },
  derived: { src: '../assets/anim-v0.1/idle-transparent.webm', loop: false, playMs: 3600, scale: 1.305 },
  sleep: { src: '../assets/anim-v0.1/sleep_transparent.webm', loop: true, playMs: 3250, scale: 1.305 },
  // spray 素材整帧缩了 0.92 给水花留头顶空间，scale=1.305/0.92 补回人物大小
  spray: { src: '../assets/anim-v0.1/spray_transparent.webm', loop: false, playMs: 3380, scale: 1.418 },
  // poke/walk 素材画布 408x541，scale 按脚底锚点对齐 sleep/spray 的落点算出
  poke: { src: '../assets/anim-v0.1/poke_transparent.webm', loop: false, playMs: 2500, scale: 1.305 },
  walk: { src: '../assets/anim-v0.1/walk_transparent.webm', loop: true, playMs: 840, scale: 1.27 },
  // 状态外观四件套：与 sleep 同画布几何（脚底 0.881、身高占比一致），
  // 故 scale 同 sleep。thinking/picked 是往返循环，yawn/stretch 一次性。
  thinking: { src: '../assets/anim-v0.1/thinking_transparent.webm', loop: true, playMs: 3920, scale: 1.305 },
  yawn: { src: '../assets/anim-v0.1/yawn_transparent.webm', loop: false, playMs: 3420, scale: 1.305 },
  stretch: { src: '../assets/anim-v0.1/stretch_transparent.webm', loop: false, playMs: 3080, scale: 1.305 },
  picked: { src: '../assets/anim-v0.1/picked_transparent.webm', loop: true, playMs: 3250, scale: 1.305 }
};

// 预加载全部动作视频，切换时不卡在解码上
const animationWarmup = Object.values(PET_ANIMATIONS).map((animation) => {
  const warm = document.createElement('video');
  warm.muted = true;
  warm.preload = 'auto';
  warm.src = animation.src;
  return warm;
});

// 以静态图脚底 90% 为基准，按 contain 后的实际高度计算。
const footOffsets = {"derived":-4.012,"picked":-4.012,"poke":-4.012,"sleep":-4.012,"spray":-7.823,"stretch":-4.012,"swim":-7.62,"thinking":-4.012,"walk":-3.503,"wave":-4.012,"yawn":-4.012};
let playbackId = 0;
function animationTransform(name, mirror = false) {
  return 'translateY(' + footOffsets[name] + '%) scale(' + PET_ANIMATIONS[name].scale + ')' + (mirror ? ' scaleX(-1)' : '');
}
function playPetAnimation(name, options = {}) {
  const animation = PET_ANIMATIONS[name];
  if (!animation || !elements.petAnimation) return false;
  const hold = Boolean(options.hold);
  stopPetAnimation(false);
  clearIdleAction();
  clearTimeout(idleActionTimer);
  elements.petMotion.classList.remove(...IDLE_CLASSES, 'speaking');

  const video = elements.petAnimation;
  video.loop = hold || Boolean(animation.loop);
  video.muted = true;
  video.style.transformOrigin = '50% 50%';
  const id = ++playbackId;
  video.style.transform = animationTransform(name);
  video.src = animation.src;
  video.currentTime = 0;
  video.onplaying = () => {
    if (id !== playbackId) return;
    video.onplaying = null;
    video.classList.add('is-visible');
    elements.petImage.classList.add('is-hidden');
    rebuildHitMask();
  };
  elements.petCharacter.classList.add('anim-preview');
  previewAnimation = name;
  if (name !== 'thinking') thinkingActive = false; // 被别的动作接管
  rebuildHitMask();
  video.play().catch(() => {
    if (id !== playbackId) return;
    workingAnimationActive = false;
    stopPetAnimation();
  });
  clearTimeout(previewTimer);
  previewTimer = hold ? null : setTimeout(() => {
    stopPetAnimation(false);
    if (typeof options.onDone === 'function') options.onDone();
    else scheduleIdleAction(5000);
  }, animation.playMs);
  return true;
}

function stopPetAnimation(resume = true) {
  clearTimeout(previewTimer);
  previewTimer = null;
  const video = elements.petAnimation;
  if (video) {
    ++playbackId;
    video.onplaying = null;
    video.pause();
    video.classList.remove('is-visible');
  }
  elements.petImage.classList.remove('is-hidden');
  elements.petCharacter.classList.remove('anim-preview');
  previewAnimation = '';
  rebuildHitMask();
  if (resume) scheduleIdleAction(5000);
}

/* ---------------- 动作状态机：一次性动作 + 真走路 ----------------
   规矩：poke/spray/wave 是一次性动作，播完回 idle；
   sleep/walk 是模式，要明确退出。一次性动作可以打断走路，
   播完后如果走路还没到时，自动恢复走路。睡觉时不响应戳，
   点击走 wakeUp。拖拽、打开面板、隐藏窗口都会结束走路。 */

let walking = false;
let walkDirection = -1; // -1 向左（素材原生朝向），1 向右（水平翻转）
let walkTimer = null;
let walkDeadline = 0;
let walkAccumulator = 0;
const WALK_SPEED_PX_PER_SEC = 56;
const WALK_TICK_MS = 50;

function applyWalkTransform() {
  elements.petAnimation.style.transform = animationTransform('walk', walkDirection > 0);
}

function enterWalk(reason = 'manual', durationMs = 24000) {
  if (walking || sleeping || dragging || petting || document.hidden || isPanelOpen()) return false;
  stopWorkingAnimation();
  if (!playPetAnimation('walk', { hold: true })) return false;
  walking = true;
  walkDeadline = Date.now() + durationMs;
  walkAccumulator = 0;
  applyWalkTransform();
  clearInterval(walkTimer);
  walkTimer = setInterval(walkTick, WALK_TICK_MS);
  return true;
}

async function walkTick() {
  if (!walking) return;
  if (document.hidden || sleeping || dragging || isPanelOpen() || Date.now() > walkDeadline) {
    exitWalk();
    return;
  }
  walkAccumulator += (WALK_SPEED_PX_PER_SEC * WALK_TICK_MS) / 1000;
  const step = Math.floor(walkAccumulator);
  if (step < 1) return;
  walkAccumulator -= step;
  try {
    const result = await window.pet.moveWindowBy(walkDirection * step);
    if (!result || !walking) return;
    if ((walkDirection < 0 && result.x <= result.minX) ||
        (walkDirection > 0 && result.x >= result.maxX)) {
      walkDirection *= -1;
      applyWalkTransform();
    }
  } catch {
    exitWalk();
  }
}

function exitWalk() {
  if (!walking) return;
  walking = false;
  clearInterval(walkTimer);
  walkTimer = null;
  if (previewAnimation === 'walk') stopPetAnimation();
}

// 一次性动作（被戳等）：打断走路时先暂停移动，播完恢复
function playOneShot(name) {
  if (sleeping || dragging || petting) return false;
  const resumeWalk = walking;
  if (walking) {
    walking = false;
    clearInterval(walkTimer);
    walkTimer = null;
  }
  const started = playPetAnimation(name, {
    onDone: () => {
      if (resumeWalk && !sleeping && !dragging && !document.hidden &&
          !isPanelOpen() && Date.now() < walkDeadline &&
          playPetAnimation('walk', { hold: true })) {
        walking = true;
        walkAccumulator = 0;
        applyWalkTransform();
        walkTimer = setInterval(walkTick, WALK_TICK_MS);
        return;
      }
      scheduleIdleAction(5000);
    }
  });
  if (!started && resumeWalk) {
    // 动作没播成，把走路恢复原样
    walking = true;
    walkTimer = setInterval(walkTick, WALK_TICK_MS);
  }
  return started;
}

/* ---------------- 状态外观：思考 ----------------
   等 LLM 回复（聊天/快捷/语音流式首 token 前）和 Agent thinking 时，
   她托着下巴冒泡泡。延迟 450ms 才进，避免本地秒回时闪一下；
   睡觉/拖拽/走路/被戳等更高优先级状态不打断，伸懒腰可以被思考接管。 */
function startThinking() {
  if (thinkingActive || thinkingTimer) return;
  thinkingTimer = setTimeout(() => {
    thinkingTimer = null;
    if (sleeping || dragging || petting || walking || document.hidden) return;
    if (previewAnimation && previewAnimation !== 'stretch') return;
    thinkingActive = playPetAnimation('thinking', { hold: true });
  }, 450);
}

function stopThinking() {
  clearTimeout(thinkingTimer);
  thinkingTimer = null;
  if (!thinkingActive) return;
  thinkingActive = false;
  if (previewAnimation === 'thinking') {
    stopPetAnimation(false);
    scheduleIdleAction(5000);
  }
}

function idleChoices(pool) {
  const category = perceptionSituation?.category;
  const calm = ['coding','writing','office','design'].includes(category);
  const choices = pool.filter(a => !calm || ['sway','tilt','think','lean','nod'].includes(a.name));
  const preferred = category === 'media' ? 'hum' : mode === 'night' ? 'dozey' : whaleMood() === '开心' ? 'dive' : 'sway';
  return choices.map(a => a.name === preferred ? {...a, weight:a.weight*3} : a);
}
function canIdleAction() {
  if (perceptionSituation?.away || isPanelOpen() || pointerStart) return false;
  if (isQuietTime()) return false;
  if (previewAnimation) return false;
  if (document.hidden || sleeping || dragging || petting || audioPlayer) return false;
  if (actionTimer) return false;
  if (Date.now() - lastInteraction < 4500) return false;
  if (elements.petCharacter.matches(':hover')) return false;
  return !['sleeping', 'dragging', 'landing', 'annoyed', 'grooming', 'petting', 'excited']
    .some((name) => elements.petCharacter.classList.contains(name));
}

function scheduleIdleAction(delay) {
  clearTimeout(idleActionTimer);
  idleActionTimer = setTimeout(() => {
    if (!canIdleAction()) {
      scheduleIdleAction(3200);
      return;
    }
    playIdleAction();
  }, delay ?? (6500 + Math.random() * 7500));
}

function playIdleAction(forcedName) {
  const pool = idleChoices(IDLE_ACTIONS.filter((action) => !action.modes || action.modes.includes(mode)));
  if (!pool.length) {
    scheduleIdleAction(6000);
    return;
  }
  let action;
  if (forcedName) {
    action = IDLE_ACTIONS.find((entry) => entry.name === forcedName) || { name: forcedName, duration: 1600 };
  } else {
    const poolWithoutRepeat = pool.filter((entry) => entry.name !== lastIdleAction);
    const candidates = poolWithoutRepeat.length ? poolWithoutRepeat : pool;
    const total = candidates.reduce((sum, entry) => sum + entry.weight, 0);
    let roll = Math.random() * total;
    action = candidates[candidates.length - 1];
    for (const entry of candidates) {
      roll -= entry.weight;
      if (roll <= 0) {
        action = entry;
        break;
      }
    }
  }
  // 休息模式下偶尔自己散步一小段（真走路，见 enterWalk）
  if (!forcedName && mode === 'rest' && lastIdleAction !== 'walk' && pool.some(a => a.name === 'dive') && Math.random() < 0.1 && enterWalk('auto', 14000)) {
    lastIdleAction = 'walk';
    scheduleIdleAction(16000 + Math.random() * 8000);
    return;
  }
  if (action.video) {
    if (playPetAnimation(action.video)) {
      lastIdleAction = action.name;
      scheduleIdleAction(7000 + Math.random() * 7000);
      return;
    }
  }
  playIdleMotion(action.name, action.emote);
  scheduleIdleAction(7000 + Math.random() * 7000);
}

/* ---------------- 触摸 / 拖拽 ---------------- */

function zoneAt(clientX, clientY) {
  const rect = elements.petCharacter.getBoundingClientRect();
  const nx = (clientX - rect.left) / rect.width;
  const ny = (clientY - rect.top) / rect.height;
  if (ny < 0.46 && nx > 0.16 && nx < 0.84) return 'head';
  if (nx > 0.7 && ny > 0.42 && ny < 0.84) return 'tail';
  if (ny > 0.82) return 'feet';
  if (nx < 0.3 || nx > 0.7) return 'hand';
  return 'body';
}

const ZONE_KEY = {
  head: 'pat',
  tail: 'tail',
  hand: 'hand',
  body: 'body',
  feet: 'feet'
};

function bounce() {
  elements.petCharacter.classList.remove('excited');
  void elements.petCharacter.offsetWidth;
  elements.petCharacter.classList.add('excited');
  setTimeout(() => elements.petCharacter.classList.remove('excited'), 620);
}

function shake() {
  elements.petCharacter.classList.remove('annoyed');
  void elements.petCharacter.offsetWidth;
  elements.petCharacter.classList.add('annoyed');
  setTimeout(() => elements.petCharacter.classList.remove('annoyed'), 540);
}

function createClickParticles() {
  for (let index = 0; index < 7; index += 1) {
    const particle = document.createElement('span');
    particle.className = 'click-particle';
    particle.style.left = `${42 + Math.random() * 18}%`;
    particle.style.top = `${38 + Math.random() * 30}%`;
    particle.style.setProperty('--dx', `${Math.round((Math.random() - 0.5) * 150)}px`);
    particle.style.setProperty('--dy', `${Math.round(-30 - Math.random() * 100)}px`);
    elements.particleLayer.appendChild(particle);
    setTimeout(() => particle.remove(), 950);
  }
}

function interactWithPet(event) {
  noteDriveInteraction();
  if (suppressClick || dragging || petting) return;
  clearTimeout(onboardTimer);
  if (!elements.deskPanel.classList.contains('is-hidden')) closeDesk();
  lastInteraction = Date.now();
  clearIdleAction();
  if (sleeping) {
    wakeUp();
    return;
  }

  const now = Date.now();
  rapidClicks = rapidClicks.filter((time) => now - time < 3000);
  rapidClicks.push(now);
  if (rapidClicks.length >= 5 && now - lastRapidAt > 4000) {
    lastRapidAt = now;
    showSpeech(line('rapid'), 3200);
    shake();
    return;
  }

  const zone = zoneAt(event.clientX, event.clientY);
  if (zone === 'head') {
    rememberWhale('摸摸头');
    life.pats += 1;
    life.affinity = Math.min(100, life.affinity + 1);
  } else if (zone === 'tail') {
    life.affinity = Math.max(0, life.affinity - 0.5);
  } else {
    life.affinity = Math.min(100, life.affinity + 0.5);
  }
  saveLife();

  showSpeech(line(ZONE_KEY[zone] || 'body'), 3600);
  if (zone === 'head') {
    bounce();
  } else if (zone === 'tail') {
    shake();
    playOneShot('poke');
  } else {
    playOneShot('poke');
  }
  createClickParticles();

  if (zone === 'head' && life.pats > 0 && life.pats % 5 === 0) {
    setTimeout(() => showSpeech(`已经摸我 ${life.pats} 次了。`, 3200), 900);
  }
}

function schedulePetClick(event) {
  if (suppressClick) return;
  clearTimeout(clickTimer);
  const point = { clientX: event.clientX, clientY: event.clientY };
  clickTimer = setTimeout(() => interactWithPet(point), 190);
}

function beginLongPress() {
  clearTimeout(longPressTimer);
  longPressTimer = setTimeout(() => {
    if (!pointerStart || dragMoved) return;
    petting = true;
    suppressClick = true;
    stopWorkingAnimation();
    exitWalk();
    if (previewAnimation === 'poke') stopPetAnimation(false);
    clearIdleAction();
    elements.petCharacter.classList.add('petting');
    life.pats += 1;
    life.affinity = Math.min(100, life.affinity + 1);
    rememberWhale('长按陪伴');
    showSpeech(line('longPat'), 3400);
  }, 650);
}

function clearLongPress() {
  clearTimeout(longPressTimer);
  longPressTimer = null;
}

function startDrag(event) {
  if (event.button !== 0) return;
  // 只屏蔽同一次手势产生的点击。
  suppressClick = false;
  if (sleeping) {
    // 睡着时点她是叫醒，不是拖拽；这次点击也不要再触发被戳
    wakeUp();
    suppressClick = true;
    return;
  }
  // 思考/伸懒腰中直接拎走：收起状态动作，继续走拖拽流程
  if (previewAnimation === 'thinking' || previewAnimation === 'stretch') {
    stopThinking();
    if (previewAnimation === 'stretch') stopPetAnimation(false);
  }
  // 被戳/走路中允许点击穿透：连戳可以重播反应，走路中点她先停下被戳
  if (previewAnimation && previewAnimation !== 'poke' && previewAnimation !== 'walk') {
    if (workingAnimationActive) stopWorkingAnimation();
    else stopPetAnimation(false);
  }
  clearTimeout(onboardTimer);
  clearIdleAction();
  if (elements.petMotion) elements.petMotion.classList.remove('speaking');
  pointerStart = {
    x: event.screenX,
    y: event.screenY,
    id: event.pointerId,
    time: performance.now()
  };
  dragMoved = false;
  dragState = { x: event.screenX, y: event.screenY, time: performance.now(), velocity: 0 };
  elements.petCharacter.setPointerCapture(event.pointerId);
  beginLongPress();
}

function moveDrag(event) {
  if (!pointerStart) return;
  // 窗口移动过程中偶尔会丢 pointerup；如果收到的移动事件已经
  // 没有按键，说明鼠标已经松开，立即结束拖拽，避免粘在鼠标上。
  if (event.buttons === 0) {
    endDrag(event.pointerId);
    return;
  }
  const distance = Math.hypot(event.screenX - pointerStart.x, event.screenY - pointerStart.y);
  if (distance > 6) {
    dragMoved = true;
    clearLongPress();
    if (petting) {
      petting = false;
      elements.petCharacter.classList.remove('petting');
    }
  }

  const now = performance.now();
  const elapsed = Math.max(1, now - dragState.time);
  const velocity = ((event.screenX - dragState.x) / elapsed) * 1000;
  dragState = { x: event.screenX, y: event.screenY, time: now, velocity };

  if (dragMoved) {
    if (!dragging) {
      dragging = true;
      stopThinking();
      stopWorkingAnimation();
      exitWalk();
      // 被拎起来：悬空蹬腿挣扎，拖拽期间循环；CSS 的 dragging 倾斜叠加
      playPetAnimation('picked', { hold: true });
      window.pet.dragStart();
    }
    elements.petCharacter.classList.add('dragging');
    const tilt = clamp(velocity / 90, -9, 9);
    elements.petCharacter.style.setProperty('--drag-tilt', `${tilt.toFixed(1)}deg`);
    elements.petCharacter.style.setProperty('--land-tilt', `${tilt.toFixed(1)}deg`);
  }
}

function endDrag(pointerId = null) {
  if (!pointerStart) return;
  if (pointerId !== null && pointerId !== pointerStart.id) return;
  const captureId = pointerStart.id;
  try {
    if (elements.petCharacter.hasPointerCapture(captureId)) {
      elements.petCharacter.releasePointerCapture(captureId);
    }
  } catch { /* ignore */ }
  const wasPetting = petting;
  clearLongPress();
  pointerStart = null;
  window.pet.dragEnd();

  const velocity = dragState ? Math.abs(dragState.velocity) : 0;
  dragState = null;
  dragging = false;
  petting = false;
  elements.petCharacter.classList.remove('dragging', 'petting');
  if (previewAnimation === 'picked') stopPetAnimation(false);
  resetGaze();
  startWorkingAnimation();

  if (wasPetting) {
    suppressClick = true;
    return;
  }

  if (dragMoved) {
    elements.petCharacter.classList.add('landing');
    clearTimeout(dragEndTimer);
    dragEndTimer = setTimeout(() => elements.petCharacter.classList.remove('landing'), 620);
    suppressClick = true;
    if (velocity > 1100) {
      setTimeout(() => {
        shake();
        showSpeech('慢一点……有点晕。', 2800);
      }, 120);
    }
  }
}

function finishDrag(event) {
  endDrag(event.pointerId);
}

/* ---------------- 点击穿透 ---------------- */

const HIT_MASK_SCALE = 0.5;
const INTERACTIVE_PANEL_SELECTOR = [
  '.glass-panel:not(.is-hidden)',
  '.desk-panel:not(.is-hidden)',
  '.pet-toolbar.is-visible',
  '.focus-chip:not(.is-hidden)',
  '.quick-talk:not(.is-hidden)',
  '.speech-bubble:not(.hidden)',
  '#controlConfirm:not(.is-hidden)'
].join(', ');

const hitMask = { width: 0, height: 0, alpha: null };
let lastHitMaskBuild = 0;

function dilateAlpha(alpha, width, height) {
  const out = new Uint8Array(alpha);
  for (let y = 1; y < height - 1; y += 1) {
    const row = y * width;
    for (let x = 1; x < width - 1; x += 1) {
      let max = 0;
      for (let dy = -1; dy <= 1; dy += 1) {
        const base = (y + dy) * width + x;
        for (let dx = -1; dx <= 1; dx += 1) {
          const value = alpha[base + dx];
          if (value > max) max = value;
        }
      }
      out[row + x] = max;
    }
  }
  return out;
}

function rebuildHitMask() {
  const width = Math.max(1, Math.ceil(window.innerWidth * HIT_MASK_SCALE));
  const height = Math.max(1, Math.ceil(window.innerHeight * HIT_MASK_SCALE));
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) return;
  ctx.scale(HIT_MASK_SCALE, HIT_MASK_SCALE);

  const video = elements.petAnimation;
  const source = video && video.classList.contains('is-visible') && video.readyState >= 2
    ? video
    : elements.petImage;
  if (source) {
    const rect = source.getBoundingClientRect();
    if (rect.width > 0 && rect.height > 0) {
      try {
        const ratio = source === video ? video.videoWidth / video.videoHeight : source.naturalWidth / source.naturalHeight;
        const w = Math.min(rect.width, rect.height * ratio);
        const h = w / ratio;
        const left = rect.left + (rect.width - w) / 2;
        if (source === video && previewAnimation === 'walk' && walkDirection > 0) {
          ctx.translate(left * 2 + w, 0);
          ctx.scale(-1, 1);
        }
        ctx.drawImage(source, left, rect.top + (rect.height - h) / 2, w, h);
      } catch {
        // 视频帧还没准备好时沿用静态图轮廓
      }
    }
  }

  const rgba = ctx.getImageData(0, 0, width, height).data;
  const alpha = new Uint8Array(width * height);
  for (let index = 0; index < alpha.length; index += 1) alpha[index] = rgba[index * 4 + 3];
  hitMask.width = width;
  hitMask.height = height;
  hitMask.alpha = dilateAlpha(alpha, width, height);
  lastHitMaskBuild = performance.now();
}

function isPetSilhouettePoint(x, y) {
  if (!hitMask.alpha) {
    const rect = elements.petImage.getBoundingClientRect();
    return x >= rect.left && x <= rect.right && y >= rect.top && y <= rect.bottom;
  }
  const mx = Math.floor(x * HIT_MASK_SCALE);
  const my = Math.floor(y * HIT_MASK_SCALE);
  if (mx < 0 || my < 0 || mx >= hitMask.width || my >= hitMask.height) return false;
  return hitMask.alpha[my * hitMask.width + mx] >= 16;
}

function isPanelPoint(x, y) {
  const target = document.elementFromPoint(x, y);
  if (!target) return false;
  if (document.body.classList.contains('compact') && target.closest('.pet-nameplate')) return true;
  return Boolean(target.closest(INTERACTIVE_PANEL_SELECTOR));
}

function updateMouseRegion(point) {
  if (!point) {
    setIgnoreMouse(true);
    hidePetToolbarSoon();
    return;
  }
  if (dragging || petting) return;
  if (point.x < 0 || point.y < 0 || point.x > window.innerWidth || point.y > window.innerHeight) {
    setIgnoreMouse(true);
    hidePetToolbarSoon();
    return;
  }
  const imageRect = elements.petImage.getBoundingClientRect();
  const nearPet = point.x >= imageRect.left - 24 && point.x <= imageRect.right + 24 &&
    point.y >= imageRect.top - 24 && point.y <= imageRect.bottom + 24;
  if (nearPet && performance.now() - lastHitMaskBuild > 250) rebuildHitMask();

  const overPet = isPetSilhouettePoint(point.x, point.y);
  const target = document.elementFromPoint(point.x, point.y);
  const overToolbar = Boolean(target && target.closest('.pet-toolbar'));
  if (overPet || overToolbar) {
    showPetToolbar();
  } else {
    hidePetToolbarSoon();
  }
  setIgnoreMouse(!(overPet || isPanelPoint(point.x, point.y)));
}

elements.petImage.addEventListener('load', rebuildHitMask);
elements.petAnimation.addEventListener('loadeddata', rebuildHitMask);
window.addEventListener('resize', rebuildHitMask);
rebuildHitMask();

/* ---------------- 事件绑定 ---------------- */

byId('toggleChat').addEventListener('click', toggleChat);
byId('closeChat').addEventListener('click', () => {
  elements.chatPanel.classList.add('is-hidden');
  syncWindowMode();
});
byId('openSettings').addEventListener('click', () => showSettings('pet'));
byId('openSettingsFromChat').addEventListener('click', () => showSettings('chat'));
byId('closeSettings').addEventListener('click', closeSettings);
byId('toggleDesk').addEventListener('click', toggleDesk);
byId('closeDesk').addEventListener('click', closeDesk);
byId('openDeskFromChat').addEventListener('click', () => showDesk());
byId('hidePet').addEventListener('click', () => window.pet.hideWindow());

byId('toggleTop').addEventListener('click', async () => {
  const value = await window.pet.setAlwaysOnTop(!appState.alwaysOnTop);
  updateState({ alwaysOnTop: value });
  showSpeech(value ? '我会乖乖待在最前面。' : '我先不挡住其他窗口啦。');
});

byId('getApiKey').addEventListener('click', () => {
  window.pet.openExternal('https://platform.deepseek.com/api_keys');
});

byId('openApiDocs').addEventListener('click', () => {
  window.pet.openExternal('https://api-docs.deepseek.com/');
});

byId('toggleKeyVisibility').addEventListener('click', () => {
  elements.apiKeyInput.type = elements.apiKeyInput.type === 'password' ? 'text' : 'password';
});

elements.saveSettings.addEventListener('click', async () => {
  elements.saveSettings.disabled = true;
  elements.settingsMessage.classList.remove('error');
  elements.settingsMessage.textContent = '正在保存…';
  const result = await window.pet.saveSettings({
    apiKey: elements.apiKeyInput.value,
    model: elements.modelSelect.value,
    voiceId: elements.voiceSelect.value,
    voiceEngine: elements.voiceEngine.value,
    edgeVoice: elements.edgeVoice.value,
    voiceRate: elements.voiceRate.value,
    contextEnabled: elements.contextEnabled.checked,
    localAgentEnabled: elements.localAgentEnabled.checked,
    autoMemoryEnabled: elements.autoMemoryEnabled ? elements.autoMemoryEnabled.checked : appState.autoMemoryEnabled !== false,
    reflectionEnabled: elements.reflectionEnabled ? elements.reflectionEnabled.checked : appState.reflectionEnabled !== false,
    perceptionEnabled: elements.perceptionEnabled ? elements.perceptionEnabled.checked : appState.perceptionEnabled !== false,
    drivesEnabled: elements.drivesEnabled ? elements.drivesEnabled.checked : appState.drivesEnabled !== false,
    skillsEnabled: elements.skillsEnabled ? elements.skillsEnabled.checked : appState.skillsEnabled !== false,
    activityLevel: elements.activityLevel ? elements.activityLevel.value : (appState.activityLevel || 'normal'),
    autoHideFullscreen: elements.autoHideFullscreen.checked
  });
  elements.saveSettings.disabled = false;

  if (!result.ok) {
    elements.settingsMessage.textContent = result.error;
    elements.settingsMessage.classList.add('error');
    return;
  }

  updateState(result.state);
  populateModels();
  elements.apiKeyInput.value = '';
  elements.settingsMessage.textContent = result.state.hasApiKey ? '保存成功，鲸小深已准备好聊天。' : '设置已保存，目前仍是本地演示模式。';
});

byId('clearApiKey').addEventListener('click', async () => {
  const result = await window.pet.saveSettings({
    clearKey: true,
    model: elements.modelSelect.value,
    voiceId: elements.voiceSelect.value,
    voiceEngine: elements.voiceEngine.value,
    edgeVoice: elements.edgeVoice.value,
    voiceRate: elements.voiceRate.value
  });
  if (result.ok) {
    updateState(result.state);
    elements.apiKeyInput.value = '';
    elements.settingsMessage.classList.remove('error');
    elements.settingsMessage.textContent = '已清除本机保存的密钥。';
  }
});

document.querySelectorAll('[data-schedule-action]').forEach((button) => {
  button.addEventListener('click', async (event) => {
    event.stopPropagation();
    const reminder = activeScheduleReminder;
    if (!reminder) return;
    const action = button.dataset.scheduleAction;
    hideScheduleActions();
    hideSpeechBubble();
    const result = await window.pet.scheduleReminderAction({
      eventId: reminder.id,
      taskId: reminder.taskId,
      action
    });
    if (!result.ok) {
      showSpeech(result.error || '操作失败。', 3600);
      return;
    }
    showSpeech(action === 'done' ? '好，完成了。' : '好，5 分钟后再提醒你。', 3200);
  });
});

elements.chatForm.addEventListener('submit', (event) => {
  event.preventDefault();
  sendCurrentMessage();
});

elements.chatInput.addEventListener('keydown', (event) => {
  if (event.key === 'Enter' && !event.shiftKey && !event.isComposing) {
    event.preventDefault();
    sendCurrentMessage();
  }
});

elements.chatInput.addEventListener('input', () => {
  elements.chatInput.style.height = 'auto';
  elements.chatInput.style.height = `${Math.min(elements.chatInput.scrollHeight, 58)}px`;
  lastInteraction = Date.now();
});

document.querySelectorAll('[data-question]').forEach((button) => {
  button.addEventListener('click', () => {
    if (busy) return;
    elements.chatInput.value = button.dataset.question;
    sendCurrentMessage();
  });
});

elements.taskForm.addEventListener('submit', (event) => {
  event.preventDefault();
  addTaskFromInput();
});

elements.agentTaskForm.addEventListener('submit', (event) => {
  event.preventDefault();
  submitAgentTask();
});

elements.clearAgentTasks.addEventListener('click', async () => {
  const result = await window.pet.clearAgentTasks();
  if (result.ok) {
    agentTasks = result.tasks || [];
    renderAgentTasks();
  }
});

elements.taskInput.addEventListener('input', () => { lastInteraction = Date.now(); });
elements.startFocus.addEventListener('click', () => startFocus(45));
elements.wrapUp.addEventListener('click', wrapUp);
elements.stopFocus.addEventListener('click', () => endFocus(true));

elements.petCharacter.addEventListener('pointerdown', startDrag);
elements.petCharacter.addEventListener('pointermove', moveDrag);
elements.petCharacter.addEventListener('pointerup', finishDrag);
elements.petCharacter.addEventListener('pointercancel', finishDrag);
// 窗口被拖动时 pointerup 可能落在窗口外，补全局兜底，避免拖拽状态卡住。
document.addEventListener('pointerup', finishDrag, true);
document.addEventListener('pointercancel', finishDrag, true);
window.addEventListener('blur', () => endDrag());
elements.petCharacter.addEventListener('click', schedulePetClick);
elements.petCharacter.addEventListener('dblclick', () => {
  if (suppressClick) return;
  clearTimeout(clickTimer);
  openQuickTalk();
});

if (elements.skillActions) {
  elements.skillActions.addEventListener('click', async (event) => {
    const action = event.target?.dataset?.skillAction;
    if (!action || !activeSkillProposal) return;
    event.stopPropagation();
    const skill = activeSkillProposal;
    activeSkillProposal = null;
    elements.skillActions.classList.add('is-hidden');
    if (action === 'run') {
      showSpeech('好，我依次打开。', 4000);
      const result = await window.pet.runSkill(skill.id);
      if (result.skills) { skillState = result.skills; renderSkills(); }
      showSpeech(result.ok ? '都打开啦。' : (result.error || '没打开成功。'), 5000);
    } else {
      const result = await window.pet.rejectSkill(skill.id);
      if (result.skills) { skillState = result.skills; renderSkills(); }
      showSpeech('好，那今天不用。', 3600);
    }
  });
}

elements.speechBubble.addEventListener('click', () => showChat());

elements.quickForm.addEventListener('submit', (event) => {
  event.preventDefault();
  hideClipboardActions();
  askFromQuick(elements.quickInput.value);
});

elements.quickMic.addEventListener('click', async () => {
  if (audioPlayer || voiceReplyActive) {
    // She is speaking: tap to interrupt her and talk instead.
    onBargeIn();
    return;
  }
  if (continuousVoiceActive) {
    stopContinuousVoice('manual');
    return;
  }
  await beginContinuousVoice();
});
elements.toggleHotword.addEventListener('click', toggleHotword);
elements.quickClose.addEventListener('click', () => closeQuickTalk());
elements.quickExpand.addEventListener('click', expandQuickTalk);

elements.quickSpeakToggle.addEventListener('click', () => {
  setVoiceEnabled(!speakReplies, { announce: false });
  setQuickStatus(speakReplies ? '语音回复已开。' : '语音回复已关。');
});

elements.toggleVoice.addEventListener('click', () => setVoiceEnabled(!speakReplies));

elements.voiceEnabled.addEventListener('change', () => {
  setVoiceEnabled(elements.voiceEnabled.checked, { announce: false });
  elements.voiceStatus.classList.remove('error');
  elements.voiceStatus.textContent = speakReplies ? '回复时会朗读。' : '回复时不朗读。';
});

elements.voiceSelect.addEventListener('change', async () => {
  appState.voiceId = elements.voiceSelect.value;
  const result = await window.pet.saveSettings({
    model: appState.model,
    voiceId: appState.voiceId,
    voiceEngine: elements.voiceEngine.value,
    edgeVoice: elements.edgeVoice.value
  });
  if (result.ok) {
    updateState(result.state);
    elements.voiceStatus.classList.remove('error');
    elements.voiceStatus.textContent = '音色已切换。';
  } else {
    elements.voiceStatus.classList.add('error');
    elements.voiceStatus.textContent = result.error;
  }
});

elements.voiceEngine.addEventListener('change', async () => {
  appState.voiceEngine = elements.voiceEngine.value;
  syncVoiceRows();
  const result = await window.pet.saveSettings({
    model: appState.model,
    voiceId: elements.voiceSelect.value,
    voiceEngine: appState.voiceEngine,
    edgeVoice: elements.edgeVoice.value,
    voiceRate: elements.voiceRate.value
  });
  if (result.ok) {
    updateState(result.state);
    syncVoiceRows();
  } else {
    elements.voiceStatus.classList.add('error');
    elements.voiceStatus.textContent = result.error;
  }
});

elements.edgeVoice.addEventListener('change', async () => {
  appState.edgeVoice = elements.edgeVoice.value;
  const result = await window.pet.saveSettings({
    model: appState.model,
    voiceId: elements.voiceSelect.value,
    voiceEngine: 'edge',
    edgeVoice: appState.edgeVoice,
    voiceRate: elements.voiceRate.value
  });
  if (result.ok) {
    updateState(result.state);
    elements.voiceStatus.classList.remove('error');
    elements.voiceStatus.textContent = 'Edge 音色已切换。';
  } else {
    elements.voiceStatus.classList.add('error');
    elements.voiceStatus.textContent = result.error;
  }
});

elements.voiceRate.addEventListener('change', async () => {
  appState.voiceRate = elements.voiceRate.value;
  const result = await window.pet.saveSettings({
    model: appState.model,
    voiceId: elements.voiceSelect.value,
    voiceEngine: elements.voiceEngine.value,
    edgeVoice: elements.edgeVoice.value,
    voiceRate: appState.voiceRate
  });
  if (result.ok) {
    updateState(result.state);
    elements.voiceStatus.classList.remove('error');
    elements.voiceStatus.textContent = `语速已设为 ${appState.voiceRate}×。`;
  } else {
    elements.voiceStatus.classList.add('error');
    elements.voiceStatus.textContent = result.error;
  }
});

elements.testVoice.addEventListener('click', async () => {
  const engine = elements.voiceEngine.value || 'edge';
  if (engine === 'deepseek' && !appState.hasApiKey) {
    elements.voiceStatus.classList.add('error');
    elements.voiceStatus.textContent = 'DeepSeek 音色需要先保存 API Key。';
    return;
  }
  elements.testVoice.disabled = true;
  elements.voiceStatus.classList.remove('error');
  elements.voiceStatus.textContent = '正在合成试听…';
  const result = await window.pet.speak({
    text: '你好，我是鲸小深，今天也一起。',
    engine,
    voiceId: elements.voiceSelect.value,
    edgeVoice: elements.edgeVoice.value,
    rate: elements.voiceRate.value
  });
  elements.testVoice.disabled = false;
  if (!result.ok) {
    elements.voiceStatus.classList.add('error');
    elements.voiceStatus.textContent = result.error || '试听失败。';
    return;
  }
  playAudioResult(result);
  elements.voiceStatus.textContent = '正在播放试听。';
});

elements.hotwordEnabled.addEventListener('change', async () => {
  if (elements.hotwordEnabled.checked) {
    await startHotword();
    if (!hotwordActive) elements.hotwordEnabled.checked = false;
  } else {
    stopHotword();
  }
});

elements.localWakeEnabled.addEventListener('change', async () => {
  await setLocalWakeMode(elements.localWakeEnabled.checked);
});

elements.micSensitivity.addEventListener('change', () => {
  const value = ['high', 'normal', 'low'].includes(elements.micSensitivity.value)
    ? elements.micSensitivity.value
    : 'normal';
  micSensitivity = value;
  life.micSensitivity = value;
  saveLife();
  hotwordThreshold = computeHotwordThreshold();
  updateHotwordSetting(hotwordActive ? '待命中：灵敏度已调整。' : '灵敏度已保存。');
});

elements.notificationsEnabled.addEventListener('change', () => {
  life.notifications = elements.notificationsEnabled.checked;
  saveLife();
});

elements.controlEnabled.addEventListener('change', () => {
  setControlEnabled(elements.controlEnabled.checked, { announce: true });
});

elements.controlAllow.addEventListener('click', () => resolveControlConfirm(true));
elements.controlCancel.addEventListener('click', () => resolveControlConfirm(false));

elements.autoStart.addEventListener('change', () => applyAutoStart(elements.autoStart.checked));

elements.contextEnabled.addEventListener('change', async () => {
  appState.contextEnabled = elements.contextEnabled.checked;
  const result = await window.pet.saveSettings({
    model: appState.model,
    voiceId: elements.voiceSelect.value,
    voiceEngine: elements.voiceEngine.value,
    edgeVoice: elements.edgeVoice.value,
    voiceRate: elements.voiceRate.value,
    contextEnabled: appState.contextEnabled
  });
  if (result.ok) {
    updateState(result.state);
    elements.settingsMessage.classList.remove('error');
    elements.settingsMessage.textContent = appState.contextEnabled
      ? '她可以知道当前应用名了。'
      : '已关闭当前应用读取。';
  } else {
    elements.contextEnabled.checked = !appState.contextEnabled;
    elements.settingsMessage.textContent = result.error;
    elements.settingsMessage.classList.add('error');
  }
});

elements.proactiveEnabled.addEventListener('change', () => {
  life.proactiveEnabled = elements.proactiveEnabled.checked;
  saveLife();
  if (!life.proactiveEnabled) lastProactiveAt = 0;
});

elements.autoHideFullscreen.addEventListener('change', async () => {
  appState.autoHideFullscreen = elements.autoHideFullscreen.checked;
  const result = await window.pet.saveSettings({
    model: appState.model,
    voiceId: elements.voiceSelect.value,
    voiceEngine: elements.voiceEngine.value,
    edgeVoice: elements.edgeVoice.value,
    voiceRate: elements.voiceRate.value,
    contextEnabled: elements.contextEnabled.checked,
    localAgentEnabled: elements.localAgentEnabled.checked,
    autoHideFullscreen: appState.autoHideFullscreen
  });
  if (result.ok) {
    updateState(result.state);
  } else {
    elements.autoHideFullscreen.checked = !appState.autoHideFullscreen;
  }
});

elements.localAgentEnabled.addEventListener('change', async () => {
  appState.localAgentEnabled = elements.localAgentEnabled.checked;
  const result = await window.pet.saveSettings({
    model: appState.model,
    voiceId: elements.voiceSelect.value,
    voiceEngine: elements.voiceEngine.value,
    edgeVoice: elements.edgeVoice.value,
    voiceRate: elements.voiceRate.value,
    contextEnabled: elements.contextEnabled.checked,
    localAgentEnabled: appState.localAgentEnabled
  });
  if (result.ok) {
    updateState(result.state);
  } else {
    elements.localAgentEnabled.checked = !appState.localAgentEnabled;
    elements.settingsMessage.textContent = result.error;
    elements.settingsMessage.classList.add('error');
  }
});

if (elements.autoMemoryEnabled) {
  elements.autoMemoryEnabled.addEventListener('change', async () => {
    appState.autoMemoryEnabled = elements.autoMemoryEnabled.checked;
    const result = await window.pet.saveSettings({
      model: appState.model,
      voiceId: elements.voiceSelect.value,
      voiceEngine: elements.voiceEngine.value,
      edgeVoice: elements.edgeVoice.value,
      voiceRate: elements.voiceRate.value,
      contextEnabled: elements.contextEnabled.checked,
      localAgentEnabled: elements.localAgentEnabled.checked,
      autoMemoryEnabled: appState.autoMemoryEnabled
    });
    if (result.ok) {
      updateState(result.state);
      elements.settingsMessage.textContent = appState.autoMemoryEnabled
        ? '聊天自动记事已开启。'
        : '聊天自动记事已关闭，只记你明确说的。';
    } else {
      elements.autoMemoryEnabled.checked = !appState.autoMemoryEnabled;
      elements.settingsMessage.textContent = result.error;
      elements.settingsMessage.classList.add('error');
    }
  });
}

if (elements.reflectionEnabled) {
  elements.reflectionEnabled.addEventListener('change', async () => {
    appState.reflectionEnabled = elements.reflectionEnabled.checked;
    const result = await window.pet.saveSettings({
      model: appState.model,
      voiceId: elements.voiceSelect.value,
      voiceEngine: elements.voiceEngine.value,
      edgeVoice: elements.edgeVoice.value,
      voiceRate: elements.voiceRate.value,
      contextEnabled: elements.contextEnabled.checked,
      localAgentEnabled: elements.localAgentEnabled.checked,
      autoMemoryEnabled: appState.autoMemoryEnabled,
      reflectionEnabled: appState.reflectionEnabled
    });
    if (result.ok) {
      updateState(result.state);
      elements.settingsMessage.textContent = appState.reflectionEnabled
        ? '每日反思整理已开启，她会把记忆碎片整合成认识。'
        : '每日反思整理已关闭。';
    } else {
      elements.reflectionEnabled.checked = !appState.reflectionEnabled;
      elements.settingsMessage.textContent = result.error;
      elements.settingsMessage.classList.add('error');
    }
  });
}

if (elements.perceptionEnabled) {
  elements.perceptionEnabled.addEventListener('change', async () => {
    appState.perceptionEnabled = elements.perceptionEnabled.checked;
    const result = await window.pet.saveSettings({
      model: appState.model,
      voiceId: elements.voiceSelect.value,
      voiceEngine: elements.voiceEngine.value,
      edgeVoice: elements.edgeVoice.value,
      voiceRate: elements.voiceRate.value,
      contextEnabled: elements.contextEnabled.checked,
      localAgentEnabled: elements.localAgentEnabled.checked,
      autoMemoryEnabled: appState.autoMemoryEnabled,
      reflectionEnabled: appState.reflectionEnabled,
      perceptionEnabled: appState.perceptionEnabled
    });
    if (result.ok) {
      updateState(result.state);
      if (!appState.perceptionEnabled) notePerception(null);
      elements.settingsMessage.textContent = appState.perceptionEnabled
        ? '持续感知已开启，她会知道你正在做什么。'
        : '持续感知已关闭，她不再感知你的活动。';
    } else {
      elements.perceptionEnabled.checked = !appState.perceptionEnabled;
      elements.settingsMessage.textContent = result.error;
      elements.settingsMessage.classList.add('error');
    }
  });
}

async function saveDriveSettings(message) {
  const result = await window.pet.saveSettings({
    model: appState.model,
    voiceId: elements.voiceSelect.value,
    voiceEngine: elements.voiceEngine.value,
    edgeVoice: elements.edgeVoice.value,
    voiceRate: elements.voiceRate.value,
    contextEnabled: elements.contextEnabled.checked,
    localAgentEnabled: elements.localAgentEnabled.checked,
    autoMemoryEnabled: appState.autoMemoryEnabled,
    reflectionEnabled: appState.reflectionEnabled,
    perceptionEnabled: appState.perceptionEnabled,
    drivesEnabled: appState.drivesEnabled,
    skillsEnabled: appState.skillsEnabled,
    activityLevel: appState.activityLevel
  });
  if (result.ok) {
    updateState(result.state);
    elements.settingsMessage.textContent = message;
    refreshDrivesStatus();
  } else {
    elements.settingsMessage.textContent = result.error;
    elements.settingsMessage.classList.add('error');
  }
}

if (elements.drivesEnabled) {
  elements.drivesEnabled.addEventListener('change', () => {
    appState.drivesEnabled = elements.drivesEnabled.checked;
    saveDriveSettings(appState.drivesEnabled
      ? '内在驱动已开启，她会偶尔主动找你。'
      : '内在驱动已关闭，她只会在你找她时回应。');
  });
}

if (elements.activityLevel) {
  elements.activityLevel.addEventListener('change', () => {
    appState.activityLevel = elements.activityLevel.value;
    const label = { quiet: '安静', normal: '适中', lively: '活泼' }[appState.activityLevel] || '适中';
    saveDriveSettings(`活跃度已设为${label}。`);
  });
}

if (elements.skillsEnabled) {
  elements.skillsEnabled.addEventListener('change', () => {
    appState.skillsEnabled = elements.skillsEnabled.checked;
    saveDriveSettings(appState.skillsEnabled
      ? '程序性学习已开启，她会观察并学你的流程。'
      : '程序性学习已关闭，她不再学习新流程。');
  });
}

if (elements.addSkill) {
  elements.addSkill.addEventListener('click', async () => {
    const apps = [...elements.skillApps.selectedOptions].map((option) => ({ id: option.value }));
    if (!apps.length) {
      elements.settingsMessage.textContent = '先在列表里选至少一个应用（按住 Ctrl 多选）。';
      elements.settingsMessage.classList.add('error');
      return;
    }
    const result = await window.pet.addSkill({
      name: elements.skillName.value.trim(),
      apps
    });
    if (result.ok) {
      skillState = result.skills;
      renderSkills();
      elements.skillName.value = '';
      elements.settingsMessage.classList.remove('error');
      elements.settingsMessage.textContent = '学会了，在技能列表里点“运行”就能依次打开。';
    } else {
      elements.settingsMessage.textContent = result.error || '添加失败。';
      elements.settingsMessage.classList.add('error');
    }
  });
}

if (elements.reflectNow) {
  elements.reflectNow.addEventListener('click', async () => {
    elements.reflectNow.disabled = true;
    elements.settingsMessage.classList.remove('error');
    elements.settingsMessage.textContent = '她正在整理记忆……';
    try {
      const result = await window.pet.reflectMemoryNow();
      if (result.ok) {
        memoryState = result;
        renderMemory();
        elements.settingsMessage.textContent = result.added
          ? `整理完了，形成了 ${result.added} 条新认识，在图里找最亮的神经元。`
          : '整理完了，这次没有形成新的认识。';
      } else {
        elements.settingsMessage.textContent = result.error || '整理失败。';
        elements.settingsMessage.classList.add('error');
      }
    } catch {
      elements.settingsMessage.textContent = '整理失败，稍后再试。';
      elements.settingsMessage.classList.add('error');
    } finally {
      elements.reflectNow.disabled = false;
    }
  });
}

if (window.pet.onMemoryUpdated) {
  window.pet.onMemoryUpdated((state) => {
    if (state && Array.isArray(state.neurons)) {
      memoryState = state;
      renderMemory();
    }
  });
}

elements.addMemory.addEventListener('click', async () => {
  const result = await addMemoryFact(elements.memoryInput.value);
  if (result.ok) {
    elements.memoryInput.value = '';
    elements.settingsMessage.classList.remove('error');
    elements.settingsMessage.textContent = '记住了。';
  } else {
    elements.settingsMessage.textContent = result.error || '记忆失败。';
    elements.settingsMessage.classList.add('error');
  }
});

elements.memoryInput.addEventListener('keydown', (event) => {
  if (event.key === 'Enter' && !event.isComposing) {
    event.preventDefault();
    elements.addMemory.click();
  }
});

elements.clearMemory.addEventListener('click', async () => {
  const result = await window.pet.clearMemory();
  if (result.ok) {
    memoryState = result;
    renderMemory();
  }
});

elements.openLogs.addEventListener('click', () => {
  window.pet.openLogs();
});

let availableUpdate = null;
elements.checkUpdate.addEventListener('click', async () => {
  elements.checkUpdate.disabled = true;
  elements.updateStatus.classList.remove('error');
  elements.updateStatus.textContent = '正在检查……';
  try {
    const result = await window.pet.checkUpdate();
    availableUpdate = result.available ? result : null;
    if (result.available) {
      elements.applyUpdate.classList.remove('is-hidden');
      elements.updateStatus.textContent = `发现 ${result.version}，当前 ${result.current}。`;
    } else {
      elements.applyUpdate.classList.add('is-hidden');
      elements.updateStatus.textContent = `已是最新版本 ${result.current}。`;
    }
  } catch {
    elements.updateStatus.textContent = '检查更新失败。';
    elements.updateStatus.classList.add('error');
  } finally {
    elements.checkUpdate.disabled = false;
  }
});

elements.applyUpdate.addEventListener('click', async () => {
  if (!availableUpdate?.path) return;
  elements.applyUpdate.disabled = true;
  elements.updateStatus.textContent = '正在重启到新版本……';
  await window.pet.applyUpdate(availableUpdate.path);
});

window.addEventListener('error', (event) => {
  try {
    window.pet?.logError('renderer-error', `${event.message} (${event.filename}:${event.lineno}:${event.colno})`);
  } catch {
    // ignore
  }
});

window.addEventListener('unhandledrejection', (event) => {
  try {
    const reason = event.reason;
    window.pet?.logError('renderer-rejection', reason?.stack || String(reason));
  } catch {
    // ignore
  }
});

elements.addCustomApp.addEventListener('click', async () => {
  elements.addCustomApp.disabled = true;
  const result = await window.pet.addCustomApp(elements.customAppName.value.trim());
  elements.addCustomApp.disabled = false;
  if (result.canceled) return;
  if (!result.ok) {
    elements.settingsMessage.textContent = result.error || '添加失败。';
    elements.settingsMessage.classList.add('error');
    return;
  }
  appState.customApps = result.apps;
  elements.customAppName.value = '';
  renderCustomApps();
  elements.settingsMessage.classList.remove('error');
  elements.settingsMessage.textContent = '已加入白名单，可以直接说“打开别名”。';
});

elements.scanApps.addEventListener('click', async () => {
  elements.scanApps.disabled = true;
  elements.settingsMessage.classList.remove('error');
  elements.settingsMessage.textContent = '正在扫描开始菜单、桌面和应用列表…';
  try {
    const result = await window.pet.scanApps();
    if (!result.ok) {
      elements.settingsMessage.classList.add('error');
      elements.settingsMessage.textContent = result.error || '扫描失败。';
      return;
    }
    appState.customApps = result.apps;
    renderCustomApps();
    elements.settingsMessage.textContent = result.added
      ? `已加入 ${result.added} 个应用，可以直接说“打开应用名”。`
      : '没有发现新的应用。';
  } catch {
    elements.settingsMessage.classList.add('error');
    elements.settingsMessage.textContent = '扫描失败。';
  } finally {
    elements.scanApps.disabled = false;
  }
});

elements.tryMotion.addEventListener('click', () => {
  closeDesk();
  playIdleAction();
});

elements.tryDerived.addEventListener('click', () => {
  closeDesk();
  playIdleAction('derived');
});

elements.trySpray.addEventListener('click', () => {
  closeDesk();
  playIdleAction('spray');
});

elements.trySleep.addEventListener('click', () => {
  closeDesk();
  goToSleep();
});

elements.tryWalk.addEventListener('click', () => {
  closeDesk();
  showWalkScene('manual');
});


document.addEventListener('keydown', (event) => {
  if (event.key !== 'Escape') return;
  if (!elements.controlConfirm.classList.contains('is-hidden')) {
    resolveControlConfirm(false);
    return;
  }
  if (!elements.quickTalk.classList.contains('is-hidden')) {
    closeQuickTalk();
    return;
  }
  if (!elements.chatPanel.classList.contains('is-hidden')) {
    elements.chatPanel.classList.add('is-hidden');
    syncWindowMode();
    return;
  }
  if (!elements.settingsPanel.classList.contains('is-hidden')) {
    closeSettings();
    return;
  }
  if (!elements.deskPanel.classList.contains('is-hidden')) closeDesk();
});

elements.petImage.addEventListener('error', () => {
  if (elements.petImage.dataset.fallback) return;
  elements.petImage.dataset.fallback = 'true';
  elements.petImage.src = '../assets/whale-girl.png';
});

elements.petCharacter.addEventListener('mouseenter', () => { lastInteraction = Date.now(); });
elements.petCharacter.addEventListener('pointerdown', () => { lastInteraction = Date.now(); });

elements.petStage.addEventListener('mouseenter', showPetToolbar);
elements.petStage.addEventListener('mouseleave', hidePetToolbarSoon);
elements.petToolbar.addEventListener('mouseenter', showPetToolbar);
elements.petToolbar.addEventListener('mouseleave', hidePetToolbarSoon);
elements.petToolbar.addEventListener('focusin', showPetToolbar);
elements.petToolbar.addEventListener('focusout', hidePetToolbarSoon);

document.addEventListener('mouseleave', () => {
  if (!dragging) setIgnoreMouse(true);
});

document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    clearIdleAction();
    clearTimeout(idleActionTimer);
    idleActionTimer = null;
    stopHotword(true, false);
    if (isRecording) stopVoiceInput(true);
    stopAudio();
    saveLife(true);
    return;
  }
  lastInteraction = Date.now();
  wakeUp(true);
  refreshMode();
  scheduleIdleAction(2200);
  if (life.wakeOnLaunch && appState.hasApiKey && !hotwordActive) {
    setTimeout(() => {
      if (!document.hidden && !hotwordActive) startHotword();
    }, 600);
  }
});

window.addEventListener('beforeunload', () => {
  saveLife(true);
  stopHotword(true, false);
  stopAudio();
  cleanupAudio();
  window.pet.dragEnd();
});

/* ---------------- 启动 ---------------- */

async function initialize() {
  try {
    appState = await window.pet.getState();
  } catch {
    // 使用默认状态
  }

  try {
    const stored = await window.pet.getLifeFile();
    if (stored && typeof stored === 'object') {
      const localSeen = Number(life.lastSeen) || 0;
      const remoteSeen = Number(stored.savedAt) || 0;
      if (!localSeen || remoteSeen >= localSeen) {
        life = { ...life, ...stored };
      } else {
        window.pet.saveLifeFile(life);
      }
    } else {
      window.pet.saveLifeFile(life);
    }
  } catch {
    // 固定文件不可用时继续用 localStorage
  }

  updateState(appState);
  micSensitivity = ['high', 'normal', 'low'].includes(life.micSensitivity) ? life.micSensitivity : 'normal';
  elements.micSensitivity.value = micSensitivity;
  elements.notificationsEnabled.checked = life.notifications !== false;
  elements.controlEnabled.checked = life.controlEnabled === true;
  elements.autoStart.checked = life.autoStart !== false;
  updateControlUI();
  if (life.autoStart !== false) {
    window.pet.setAutoStart(true).then((result) => {
      if (result?.ok && result.supported) {
        life.autoStart = Boolean(result.enabled);
        saveLife();
      }
    }).catch(() => {});
  }
  populateModels();
  renderTasks();
  updateDeskDate();
  setMode(computeMode());
  loadMemory();
  loadAgentTasks();

  const previousSeen = Number(life.lastSeen) || 0;
  const awayMs = previousSeen ? Date.now() - previousSeen : 0;
  const pendingTasks = life.tasks.filter((task) => !task.done).length;
  let greeting = greetingForNow();
  if (previousSeen && awayMs > 30 * 60 * 1000) {
    greeting = pendingTasks > 0
      ? `你回来了。便签上还有 ${pendingTasks} 件，要接着做吗？`
      : '你回来了。今天还顺利吗？';
  }
  addMessage('assistant', greeting);
  showSpeech(greeting, 5200);
  life.lastSeen = Date.now();
  saveLife(true);

  window.pet.onCursor((point) => {
    updateMouseRegion(point);
    updateGaze(point);
  });
  window.pet.onQuickTalk(openQuickTalk);
  const applyWindowMode = (mode) => {
    const compact = Boolean(mode.compact);
    windowExpanded = !compact;
    document.body.classList.toggle('compact', compact);
    hidePetToolbarNow();
    requestAnimationFrame(rebuildHitMask);
  };
  window.pet.onWindowMode(applyWindowMode);
  // 渲染层重载时可能错过 window:mode 事件，主动查询一次主进程状态
  window.pet.getWindowMode()
    .then((mode) => { if (!isPanelOpen()) applyWindowMode(mode || {}); })
    .catch(() => {});

  window.pet.onToggleHotword(() => toggleHotword());
  window.pet.onLocalWake(async () => {
    console.log('[local-wake] renderer received wake event');
    playReminderChime();
    if (busy || quickBusy) {
      setTimeout(() => {
        if (!continuousVoiceActive) window.pet.resumeLocalWake().catch(() => {});
      }, 1800);
      return;
    }
    try {
      await openQuickTalk();
      await beginContinuousVoice();
      if (isRecording) showSpeech('我在，开始听你说。', 2600);
      console.log(`[local-wake] continuous active=${continuousVoiceActive}`);
    } catch (error) {
      console.log(`[local-wake] start failed: ${error?.message || error}`);
      showSpeech('本地唤醒收到，但麦克风没启动。', 3600);
    } finally {
      if (!continuousVoiceActive) {
        window.pet.resumeLocalWake().catch(() => {});
      }
    }
  });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && continuousVoiceActive) stopContinuousVoice('hidden');
    if (life.localWake) {
      if (document.hidden) window.pet.pauseLocalWake().catch(() => {});
      else if (!continuousVoiceActive) window.pet.resumeLocalWake().catch(() => {});
    }
  });
  window.pet.onStopControl(() => {
    cancelControlConfirm();
    setControlEnabled(false, { announce: true });
  });
  window.pet.onSystemPause(() => {
    stopHotword(true, false);
    if (continuousVoiceActive) stopContinuousVoice('hidden');
    if (life.localWake) window.pet.pauseLocalWake().catch(() => {});
    stopAudio();
  });
  window.pet.onSystemResume(() => {
    refreshMode();
    if (life.localWake) {
      window.pet.resumeLocalWake().catch(() => {});
      return;
    }
    if (life.wakeOnLaunch && appState.hasApiKey && !hotwordActive) {
      setTimeout(() => {
        if (!document.hidden && !hotwordActive) startHotword();
      }, 900);
    }
  });
  setVoiceEnabled(speakReplies, { persist: false, announce: false });
  window.pet.onTopChanged((value) => updateState({ alwaysOnTop: value }));
  window.pet.onForeground((foreground) => noteForeground(foreground));
  if (window.pet.onPerception) window.pet.onPerception((situation) => notePerception(situation));
  if (window.pet.getPerception) window.pet.getPerception().then((situation) => notePerception(situation)).catch(() => {});
  if (window.pet.onInitiativeRequest) {
    window.pet.onInitiativeRequest((request) => {
      if (!request?.drive) return;
      if (initiativeBlocked()) {
        window.pet.driveVetoed().catch(() => {});
      } else {
        window.pet.driveReady(request.drive).catch(() => {});
      }
    });
  }
  if (window.pet.onInitiative) window.pet.onInitiative((initiative) => performInitiative(initiative));
  if (window.pet.onSkillProposeRequest) {
    window.pet.onSkillProposeRequest((request) => {
      if (!request?.skillId) return;
      if (initiativeBlocked()) {
        window.pet.driveVetoed().catch(() => {});
      } else {
        window.pet.skillProposeReady(request.skillId).catch(() => {});
      }
    });
  }
  if (window.pet.onSkillPropose) window.pet.onSkillPropose((skill) => proposeSkill(skill));
  if (window.pet.onSkillLearned) {
    window.pet.onSkillLearned((skill) => {
      refreshSkills();
      if (!initiativeBlocked()) {
        showSpeech(`我发现你有个习惯流程：${skill.apps.map((appRef) => appRef.label).join('、')}。我学会了，到点会问你。`, 9000);
      }
    });
  }
  refreshSkills();
  refreshDrivesStatus();
  window.pet.getForeground().then((foreground) => noteForeground(foreground)).catch(() => {});
  window.pet.onAgentStatus((status) => applyAgentStatus(status));
  window.pet.onAppsUpdated((apps) => {
    appState.customApps = Array.isArray(apps) ? apps : [];
    renderCustomApps();
  });
  window.pet.getAgentStatus().then((status) => applyAgentStatus(status)).catch(() => {});
  elements.readClipboard.addEventListener('click', readClipboardFromSettings);
  document.querySelectorAll('[data-clipboard-action]').forEach((button) => {
    button.addEventListener('click', () => sendClipboardAction(button.dataset.clipboardAction));
  });
  window.pet.onClipboard((text) => showClipboardText(text));
  window.pet.onClipboardEmpty(() => showClipboardText(''));
  window.pet.onVoice(() => {
    if (quickBusy) return;
    openQuickTalk().then(() => startVoiceInput()).catch(() => {});
  });
  window.pet.onQuickNote(() => {
    showDesk({ focusInput: true });
  });
  window.pet.onReminder((reminder) => {
    const text = reminder?.text && reminder.text !== '时间到了。' ? reminder.text : '时间到了。';
    if (isQuietTime() || reminderDrainTimer) {
      deferReminder('timer', reminder, text);
      return;
    }
    displayTimerReminder(text);
  });
  window.pet.onScheduleReminder((reminder) => {
    if (isQuietTime() || reminderDrainTimer) {
      // 会议中先收下，不响铃；并立即 ack，避免日程桥接重复推送。
      window.pet.ackScheduleReminder(reminder.id).catch(() => {});
      deferReminder('schedule', reminder, '');
      return;
    }
    displayScheduleReminder(reminder);
  });
  window.pet.onAgentTask((task) => {
    const index = agentTasks.findIndex((item) => item.id === task.id);
    if (index >= 0) agentTasks[index] = task;
    else agentTasks.push(task);
    renderAgentTasks();
    if (task.status === 'done') {
      setPetState({ transient: 'done' });
      showSpeech(`后台任务完成：${String(task.prompt || '').slice(0, 30)}`, 4200);
    } else if (task.status === 'failed' && task.error) {
      setPetState({ transient: 'failed' });
      showSpeech(`后台任务失败：${task.error.slice(0, 50)}`, 4200);
    }
  });

  scheduleBlink();
  scheduleIdle();
  scheduleIdleAction(5200 + Math.random() * 2600);
  setInterval(tickLife, 1000);
  setInterval(checkRituals, 30000);
  clearInterval(proactiveTimer);
  proactiveTimer = setInterval(checkProactive, 60000);
  setTimeout(checkRituals, 3200);

  if (!life.onboarded) {
    life.onboarded = true;
    life.lastSeen = Date.now();
    saveLife(true);
    onboardTimer = setTimeout(() => {
      if (!document.hidden) showDesk({ focusInput: false });
    }, 2400);
  }

  if (life.wakeOnLaunch && appState.hasApiKey && !life.localWake) {
    setTimeout(() => {
      if (!document.hidden && !hotwordActive) startHotword();
    }, 1300);
  }

  if (life.localWake) {
    window.pet.setLocalWake(true).then((result) => {
      if (!result?.ok) {
        life.localWake = false;
        saveLife();
        if (elements.localWakeEnabled) elements.localWakeEnabled.checked = false;
    updateLocalWakeStatus('本地唤醒启动失败，检查 Vosk 离线唤醒组件。', true);
      }
    }).catch(() => {});
  }

  lastInteraction = Date.now();}

if (new URLSearchParams(window.location.search).has('dev')) {
  window.__petDev = {
      openDesk: () => showDesk({ focusInput: false }),
    quick: () => openQuickTalk(),
    hotword: () => toggleHotword(),
    hotwordText: (text) => handleHotwordText(text),
    ask: (text) => askFromQuick(text),
    parse: (text) => parseLocalAction(text),
    preview: (name) => playPetAnimation(name),
    stopPreview: () => stopPetAnimation(),
    clipboard: (text) => showClipboardText(text),
    customApps: () => (appState.customApps || []).map((item) => ({ id: item.id, label: item.label })),
    setCustomApps: (apps) => {
      appState.customApps = (apps || []).map((item) => ({ id: String(item.id), label: String(item.label), path: '' }));
      renderCustomApps();
    },
    action: (name) => playIdleAction(name),
    setControl: (value) => setControlEnabled(value, { announce: false }),
    control: (type, args = {}) => { handleRequest({ actions: [{ type, args, label: '测试动作', confirm: false }] }, 'chat'); },
    controlConfirm: (type, args = {}) => { handleRequest({ actions: [{ type, args, label: '测试动作', confirm: true }] }, 'chat'); },
  closeDesk,
  sleep: () => goToSleep(false),
  wake: () => wakeUp(false),
  focus: () => startFocus(45),
  stopFocus: () => endFocus(true),
  addTask,
  setTasks: (items) => {
    life.tasks = (items || []).map((text, index) => ({
      id: `dev-${index}`,
      text: String(text).slice(0, 80),
      done: false
    }));
    saveLife(true);
    renderTasks();
  },
  pet: (zone = 'head') => {
    const rect = elements.petCharacter.getBoundingClientRect();
    const points = {
      head: [rect.left + rect.width * 0.5, rect.top + rect.height * 0.34],
      tail: [rect.left + rect.width * 0.8, rect.top + rect.height * 0.62],
      body: [rect.left + rect.width * 0.5, rect.top + rect.height * 0.58],
      hand: [rect.left + rect.width * 0.26, rect.top + rect.height * 0.58]
    };
    const [x, y] = points[zone] || points.body;
    interactWithPet({ clientX: x, clientY: y });
  },
  gaze: (x, y) => updateGaze({ x, y }),
    state: () => ({
      mode,
      sleeping,
      focusEndsAt,
      tasks: life.tasks,
      affinity: life.affinity,
      pats: life.pats,
      ignoreMouse: ignoreMouseState
    })
  };
}

initialize().catch((error) => {
  console.error('初始化失败', error);
});
