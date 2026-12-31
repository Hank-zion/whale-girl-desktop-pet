const { contextBridge, ipcRenderer } = require('electron');
const persona = require('./persona');

contextBridge.exposeInMainWorld('pet', {
  getState: () => ipcRenderer.invoke('app:get-state'),
  getLifeFile: () => ipcRenderer.invoke('life:get'),
  saveLifeFile: (data) => ipcRenderer.invoke('life:save', data),
  notify: (payload) => ipcRenderer.invoke('notify:show', payload),
  saveSettings: (settings) => ipcRenderer.invoke('settings:save', settings),
  sendChat: (payload) => ipcRenderer.invoke('chat:send', payload),
  sendChatStream: (payload) => ipcRenderer.invoke('chat:send-stream', payload),
  abortChatStream: () => ipcRenderer.invoke('chat:abort-stream'),
  onChatStream: (callback) => {
    const handler = (_event, value) => callback(value);
    ipcRenderer.on('chat:stream', handler);
    return () => ipcRenderer.removeListener('chat:stream', handler);
  },
  setAlwaysOnTop: (value) => ipcRenderer.invoke('window:set-top', value),
  setExpanded: (value) => ipcRenderer.invoke('window:set-expanded', value),
  getWindowMode: () => ipcRenderer.invoke('window:get-mode'),
  setControlEnabled: (value) => ipcRenderer.invoke('control:set-enabled', value),
  runControlAction: (payload) => ipcRenderer.invoke('control:run', payload),
  getAutoStart: () => ipcRenderer.invoke('autostart:get'),
  setAutoStart: (value) => ipcRenderer.invoke('autostart:set', value),
  getForeground: () => ipcRenderer.invoke('foreground:get'),
  getPerception: () => ipcRenderer.invoke('perception:get'),
  getDrives: () => ipcRenderer.invoke('drives:get'),
  getSkills: () => ipcRenderer.invoke('skills:get'),
  addSkill: (payload) => ipcRenderer.invoke('skills:add', payload),
  removeSkill: (id) => ipcRenderer.invoke('skills:remove', id),
  runSkill: (id) => ipcRenderer.invoke('skills:run', id),
  rejectSkill: (id) => ipcRenderer.invoke('skills:reject', id),
  skillProposeReady: (id) => ipcRenderer.invoke('skills:propose-ready', id),
  noteDriveInteraction: () => ipcRenderer.invoke('drives:interacted'),
  driveReady: (drive) => ipcRenderer.invoke('drives:ready', drive),
  driveVetoed: () => ipcRenderer.invoke('drives:vetoed'),
  setLocalWake: (value) => ipcRenderer.invoke('local-wake:set', value),
  pauseLocalWake: () => ipcRenderer.invoke('local-wake:pause'),
  resumeLocalWake: () => ipcRenderer.invoke('local-wake:resume'),
  onLocalWake: (callback) => {
    ipcRenderer.on('ui:local-wake', () => callback());
  },
  readClipboard: () => ipcRenderer.invoke('clipboard:read'),
  onForeground: (callback) => ipcRenderer.on('ui:foreground', (_event, value) => callback(value)),
  onPerception: (callback) => ipcRenderer.on('ui:perception', (_event, value) => callback(value)),
  onInitiativeRequest: (callback) => ipcRenderer.on('ui:initiative-request', (_event, value) => callback(value)),
  onInitiative: (callback) => ipcRenderer.on('ui:initiative', (_event, value) => callback(value)),
  onSkillProposeRequest: (callback) => ipcRenderer.on('ui:skill-propose-request', (_event, value) => callback(value)),
  onSkillPropose: (callback) => ipcRenderer.on('ui:skill-propose', (_event, value) => callback(value)),
  onSkillLearned: (callback) => ipcRenderer.on('ui:skill-learned', (_event, value) => callback(value)),
  getAgentStatus: () => ipcRenderer.invoke('agent:get'),
  onAgentStatus: (callback) => ipcRenderer.on('ui:agent-status', (_event, value) => callback(value)),
  getMemory: () => ipcRenderer.invoke('memory:get'),
  addMemory: (fact) => ipcRenderer.invoke('memory:add', fact),
  removeMemory: (fact) => ipcRenderer.invoke('memory:remove', fact),
  clearMemory: () => ipcRenderer.invoke('memory:clear'),
  reflectMemoryNow: () => ipcRenderer.invoke('memory:reflect-now'),
  onMemoryUpdated: (callback) => ipcRenderer.on('ui:memory-updated', (_event, value) => callback(value)),
  openLogs: () => ipcRenderer.invoke('logs:open'),
  logError: (level, message) => ipcRenderer.send('logs:write', { level, message }),
  addReminder: (payload) => ipcRenderer.invoke('reminder:add', payload),
  createAgentTask: (prompt) => ipcRenderer.invoke('agent-task:create', prompt),
  listAgentTasks: () => ipcRenderer.invoke('agent-task:list'),
  cancelAgentTask: (id) => ipcRenderer.invoke('agent-task:cancel', id),
  retryAgentTask: (id) => ipcRenderer.invoke('agent-task:retry', id),
  clearAgentTasks: () => ipcRenderer.invoke('agent-task:clear'),
  onAgentTask: (callback) => ipcRenderer.on('ui:agent-task', (_event, value) => callback(value)),
  getSchedule: () => ipcRenderer.invoke('schedule:get'),
  onScheduleReminder: (callback) => ipcRenderer.on('ui:schedule-reminder', (_event, value) => callback(value)),
  ackScheduleReminder: (id) => ipcRenderer.invoke('schedule:ack', id),
  scheduleReminderAction: (payload) => ipcRenderer.invoke('schedule:action', payload),
  addScheduleTask: (payload) => ipcRenderer.invoke('schedule:add', payload),
  listReminders: () => ipcRenderer.invoke('reminder:list'),
  cancelReminder: (id, expectedDueAt) => ipcRenderer.invoke('reminder:cancel', id, expectedDueAt),
  rescheduleReminder: (payload) => ipcRenderer.invoke('reminder:reschedule', payload),
  findReports: (query) => ipcRenderer.invoke('report:find', query),
  revealReport: (file) => ipcRenderer.invoke('report:reveal', file),
  summarizeReport: (file) => ipcRenderer.invoke('report:summary', file),
  onReminder: (callback) => ipcRenderer.on('ui:reminder', (_event, value) => callback(value)),
  checkUpdate: () => ipcRenderer.invoke('update:check'),
  applyUpdate: (path) => ipcRenderer.invoke('update:apply', path),
  onClipboard: (callback) => ipcRenderer.on('ui:clipboard', (_event, value) => callback(value)),
  onClipboardEmpty: (callback) => ipcRenderer.on('ui:clipboard-empty', () => callback()),
  onVoice: (callback) => ipcRenderer.on('ui:voice', () => callback()),
  onQuickNote: (callback) => ipcRenderer.on('ui:quick-note', () => callback()),
  addCustomApp: (name) => ipcRenderer.invoke('apps:add', { name }),
  scanApps: () => ipcRenderer.invoke('apps:scan'),
  onAppsUpdated: (callback) => ipcRenderer.on('ui:apps-updated', (_event, value) => callback(value)),
  removeCustomApp: (id) => ipcRenderer.invoke('apps:remove', id),
  onStopControl: (callback) => {
    ipcRenderer.on('ui:stop-control', () => callback());
  },
  onWindowMode: (callback) => {
    ipcRenderer.on('window:mode', (_event, mode) => callback(mode || {}));
  },
  hideWindow: () => ipcRenderer.send('window:hide'),
  quitApp: () => ipcRenderer.send('app:quit'),
  openExternal: (url) => ipcRenderer.invoke('shell:open-external', url),
  dragStart: () => ipcRenderer.send('pet:drag-start'),
  dragEnd: () => ipcRenderer.send('pet:drag-end'),
  moveWindowBy: (dx) => ipcRenderer.invoke('window:move-by', dx),
  setIgnoreMouse: (ignore) => ipcRenderer.send('pet:ignore-mouse', ignore),
  transcribe: (audioBase64) => ipcRenderer.invoke('pet:transcribe', audioBase64),
  speak: (text) => ipcRenderer.invoke('pet:speak', text),
  onQuickTalk: (callback) => {
    ipcRenderer.on('ui:quick-talk', () => callback());
  },
  onToggleHotword: (callback) => {
    ipcRenderer.on('ui:toggle-hotword', () => callback());
  },
  onSystemPause: (callback) => {
    ipcRenderer.on('system:pause-listening', () => callback());
  },
  onSystemResume: (callback) => {
    ipcRenderer.on('system:resume-listening', () => callback());
  },
  onCursor: (callback) => {
    ipcRenderer.on('pet:cursor', (_event, point) => callback(point));
  },
  getPersona: () => ({
    greetings: [...persona.GREETINGS],
    clickReplies: [...persona.CLICK_REPLIES],
    nickname: persona.NICKNAME,
    nicknameReplies: [...persona.NICKNAME_REPLIES],
    isNicknameCall: (text) => persona.isNicknameCall(text),
    secretary: Object.fromEntries(
      Object.entries(persona.SECRETARY_LINES).map(([key, lines]) => [key, [...lines]])
    )
  }),
  localReply: (text) => persona.localReply(text),
  onTopChanged: (callback) => {
    ipcRenderer.on('window:top-changed', (_event, value) => callback(Boolean(value)));
  }
});
