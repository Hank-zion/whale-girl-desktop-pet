// Pure command planning for both chat and voice. Never execute model text directly.
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.PetRequests = api;
})(globalThis, function () {
  'use strict';

  const MAX_STEPS = 4;
  const MAX_DELAY = 7 * 86400000;
  const lead = /^(?:(?:大肥鱼|大肥魚|鲸小深|小深|麻烦你|麻烦|请你|请|你能不能|你能|能不能|能否|可以|帮我|帮忙|给我|替我|先)[\s，,、。!]*)+/;
  const verb = '(?:提醒一下我|提醒我|叫我|喊我|提醒)';
  const count = '(?:\\d+(?:\\.\\d+)?|半|[零〇一二两三四五六七八九十]{1,3})';
  const units = '(?:秒钟?|分钟|分|小时|钟头)';
  const duration = new RegExp('^(' + count + ')\\s*(?:个)?\\s*(' + units + ')$');
  const after = '(' + count + '\\s*个?\\s*' + units + ')\\s*(?:以|之)?后';
  const timeFirst = new RegExp('^(?:过|在)?\\s*' + after + '[，,\\s]*(?:再|记得)?' + verb + '(.*)$');
  const verbFirst = new RegExp('^(?:记得)?' + verb + '\\s*(?:在)?' + after + '(.*)$');
  const missingTime = new RegExp('^(?:记得)?' + verb + '(.+)$');
  const separator = /\s*(?:[，,。；;]\s*)?(?:然后再?|接着|顺便|再帮我|再给我|再(?=打开|启动|把|开一下|提醒|叫我|专注|记一|调|[半\d一二三四五六七八九十])|并且|同时帮我)\s*/;
  const permitted = new Set(['open_app', 'open_custom_app', 'volume', 'media', 'task_add', 'focus_start', 'reminder']);
  const trim = text => text.trim().replace(/[。!！?？\s]+$/, '').replace(lead, '');
  const cleanBody = text => text.replace(/^[，,：:\s]+/, '').replace(/^(?:一下|一声)\s*/, '').trim();

  function delayMs(raw, number) {
    const match = raw.replace(/\s/g, '').match(duration);
    if (!match || !/^(?:\d+(?:\.\d+)?|半|[一二两三四五六七八九]?十[一二三四五六七八九]?|[一二两三四五六七八九])$/.test(match[1])) return 0;
    const ms = number(match[1]) * (/秒/.test(match[2]) ? 1000 : /分/.test(match[2]) ? 60000 : 3600000);
    return ms >= 5000 && ms <= MAX_DELAY ? Math.round(ms) : 0;
  }

  function reminder(delay, text, number) {
    const ms = delayMs(delay, number);
    if (!ms) return { reply: '提醒时间需要在 5 秒到 7 天之间。' };
    if (text.length > 200) return { reply: '提醒内容超过了 200 字，请缩短一点。' };
    return { type: 'reminder', args: { ms, text: text || '时间到了。' },
      label: delay + '后提醒你' + (text ? '「' + text + '」' : '') };
  }

  // Countdowns use the persisted alarm scheduler, independently of focus sessions.
  const timerSpan = '(' + count + '\\s*个?\\s*' + units + ')';
  const timerLead = '(?:(?:设(?:置|定)?|定|开(?:启|始)?|启动|来|建|新建|加)(?:一?个)?\\s*)?';
  const timerAfter = new RegExp('^' + timerLead + timerSpan + '\\s*的?\\s*(?:倒计时|计时器|计时|闹钟)$');
  const timerBefore = new RegExp('^' + timerLead + '(?:倒计时|计时器|计时|闹钟)(?:设为|设置为|定为)?[，,：:\\s]*' + timerSpan + '$');
  const needsTimer = /^(?:设(?:置|定)?|定|开(?:启|始)?|启动|来|建|新建|加)(?:一?个)?(?:倒计时|计时器|闹钟)$|^(?:开始)?(?:计时|倒计时)$/;
  const timerQuery = /^(?:刚才的|我的|这个)?(?:倒计时|计时器)(?:还剩多(?:久|长时间|少时间)|还剩几(?:分钟|秒)|还有多久|剩余时间|还要多久|剩多久|到点了吗|结束了吗)$/;
  const timerCancel = /^(?:取消|停止|结束|关掉)(?:一下)?(?:刚才的|这个|我的)?(?:倒计时|计时器)(?:吧|了)?$|^把(?:倒计时|计时器)(?:停了|关掉|取消)(?:吧)?$/;
  function makeTimer(span, number) {
    const result = reminder(span, '倒计时结束了。', number);
    if (result.reply) return { reply: '倒计时可设 5 秒到 7 天，这次没启动。' };
    return { ...result, timer: true, label: span.trim() + '倒计时' };
  }

  function cancellation(input) {
    if (/^(?:不用叫了|别叫了|取消提醒|取消闹钟)$/.test(input)) return { cancel: '' };
    const match = input.match(/^(?:取消|关掉|删除)(?:一下)?(?:我)?(?:的)?(.{0,80}?)(?:的)?(?:提醒|闹钟)(?:吧|了)?$/)
      || input.match(/^(?:把|将)(.{0,80}?)(?:的)?(?:提醒|闹钟)(?:取消|关掉|删掉)(?:吧|了)?$/);
    if (!match) return null;
    const query = match[1].trim();
    return { cancel: query, all: /^(全部|所有)$/.test(query) };
  }

  function selectReminders(intent, reminders) {
    if (!reminders.length) return { reply: '现在没有待提醒的事。' };
    if (intent.target) {
      const item = reminders.find(r => r.id === intent.target.id && r.dueAt === intent.target.dueAt);
      return item ? { items: [item] } : { reply: '刚才的提醒已经触发、取消或变更了，其他提醒没动。' };
    }
    if (intent.all) return { items: reminders };
    const query = intent.query ?? intent.cancel;
    if (typeof query !== 'string') return { reply: '请说明要处理哪条提醒。' };
    const matches = reminders.filter(item => item.text.includes(query));
    const exact = matches.filter(item => item.text === query);
    const items = exact.length ? exact : matches;
    if (!items.length) return { reply: '没找到「' + query + '」的提醒，其他提醒没动。' };
    if (items.length > 1) return { reply: '有好几个提醒符合，请说更具体的内容。这次没做改动。' };
    return { items };
  }

  const FOLLOWUP_MS = 120000;
  const relativeEdit = /^(?:(?:把|将)?(?:刚才|刚刚|之前)?(?:的)?(?:那个|这个|那条|这条|上一个|上一条)?(?:提醒|闹钟)?(?:的时间)?)?(改成|改到|换成|改为|调到|再推迟|推迟|延后|往后推)\s*(.+?)(?:吧|就行)?$/;
  const undoLast = /^(?:(?:刚才|刚刚)(?:的)?(?:那个|那条|这个|这条)?(?:提醒|闹钟)?|那个提醒|这条提醒|上一个提醒)(?:不用了|不要了|算了|取消吧?|取消掉|别提醒了)$|^取消(?:刚才|刚刚|上一个|上一条)(?:的)?(?:那个|那条)?(?:提醒|闹钟)?$/;
  const stop = /^(?:算了|取消|不用了|不要了|别设了|不必了)$/;
  const noRecent = '我没找到能确定的上一条提醒，请说具体内容，例如“把开会提醒改成一小时后”。';

  function followReminder(input, previous, number) {
    const last = previous?.kind === 'saved' ? previous : null;
    if (undoLast.test(input) || (last && stop.test(input))) {
      return last ? { cancel: '', target: last.target } : { reply: noRecent };
    }
    const named = input.match(/^(?:把|将)?(.{1,70}?)(?:的)?(?:提醒|闹钟)(改成|改到|换成|改为|调到|再推迟|推迟|延后|往后推)\s*(.+?)(?:吧|就行)?$/);
    const relative = input.match(relativeEdit);
    if (!relative && !named) return null;
    const operation = relative ? relative[1] : named[2];
    const raw = relative ? relative[2] : named[3];
    const delay = raw.replace(/(?:以后|之后|后)$/, '').trim();
    if (!duration.test(delay)) return null;
    if ((relative && !last) || (!relative && !named[1].trim())) return { reply: noRecent };
    const ms = delayMs(delay, number);
    if (!ms) return { reply: '提醒时间需要在 5 秒到 7 天之间，原提醒没改。' };
    const offset = /推|延/.test(operation);
    return { change: { ms, offset }, target: relative ? last.target : null, query: relative ? '' : named[1].trim() };
  }

  // Only explicit local document requests enter this path. A file name is data.
  const reportDays = {
    今天: 'today', 昨天: 'yesterday', 本周: 'week', 这周: 'week', 上周: 'last_week',
    上星期: 'last_week', 上个星期: 'last_week', 本月: 'month', 这个月: 'month',
    上个月: 'last_month', 上月: 'last_month', 最近七天: 'recent', 最近一周: 'recent', 最近7天: 'recent'
  };
  const dayPattern = new RegExp('^(' + Object.keys(reportDays).join('|') + ')');
  const fileCue = /周报|月报|日报|报告|会议纪要|笔记|文件|文档|合同|方案|简历|策划书|计划书|报价单|草稿|\.txt|\.md|\.docx/i;
  const bodyCue = /^(?:(?:正文|内容|文中|里面|文档|文件)(?:中|里|里面)?)?(?:提到(?:过|了)?|提及|包含|写着|写了|含有|有)\s*(.+)$/;
  const unquote = s => s.trim().replace(/^[「“《『"]|[」”》』"]$/g, '').trim();

  function reportQuery(input, prompted = false) {
    const folder = /^(?:在|从|到)?(?:我选的|我指定的|指定|选个|选一个|选择|其他|别的|另一个|换个)(?:文件夹|目录)(?:里面|里|中)?(?:再)?[，,\s]*/;
    input = input.replace(/^(?:我想要?|我要)(?=找|搜|查找|在我选的)/, '');
    const pick = folder.test(input);
    input = input.replace(folder, '');
    if (/(?:在哪儿|在哪里|在哪|放哪了|放哪儿了)$/.test(input)) input = '找' + input.replace(/(?:放)?(?:在哪儿|在哪里|在哪|放哪了|放哪儿了)$/, '');
    const start = input.match(/^(找一下|找出|查找|找找|搜一下|搜索|找|总结一下|总结|概括一下|概括|归纳一下|归纳|读一下|看看)\s*/);
    if (!start && !prompted) return null;
    const tail = /[，,、\s]*(?:然后|并且|并|接着|再|顺便)?(?:帮我)?(?:总结|归纳|概括|提炼)(?:一下|下|要点|重点|内容)?(?:吧)?$/;
    const body = input.slice(start?.[0].length || 0);
    const summary = /总结|概括|归纳/.test(start?.[1] || '') || tail.test(body);
    let keyword = body.replace(tail, '').replace(/^(?:一下|本地|文件夹里|文档里|鲸小深(?:文件夹)?里)(?:的)?/, '').trim();
    if (/(?:然后|不要|不用|不必|再帮|网上|网页|全网|下面这段|以下内容|发给|发送给|删除|上传)|[；;。！!?？：:]/.test(keyword)) return null;
    if (!fileCue.test(keyword) && !pick && !prompted && !/^(?:正文|内容|里面|文中)/.test(keyword)) return null;
    keyword = keyword.replace(/^(?:那份|那个|这份|一份|一个|个)?(?:我的|我)?/, '');
    const when = keyword.match(dayPattern)?.[0];
    const day = reportDays[when] || '';
    if (when) keyword = keyword.slice(when.length).replace(/^(?:我)?(?:写好|写|做过|做|修改|改过|编辑|保存|创建|整理|弄|起草)(?:了|过)?/, '').replace(/^的/, '');
    keyword = keyword.replace(/^(?:那份|那个|这份|我的|一份|一个|名为|叫做|叫)/, '').trim();
    let contains = '';
    const clause = keyword.split(/[，,]/);
    if (clause.length > 1) {
      const hint = clause[1].trim().match(bodyCue);
      if (clause.length !== 2 || !hint) return null;
      keyword = clause[0];
      contains = unquote(hint[1]);
    } else {
      const hint = keyword.match(bodyCue);
      if (hint) {
        const match = hint[1].match(/^(.+?)的(?:那份|那个|一份)?([^的]+)$/);
        contains = unquote(match ? match[1] : hint[1]);
        keyword = match ? match[2] : '';
      }
    }
    keyword = unquote(keyword.replace(/(?:的)?(?:文档|文件)$/, ''));
    if ((!keyword && !contains && !day) || keyword.length > 80 || contains.length > 80) {
      return { report: true, ask: true, pick, summary, reply: '还记得文件名、修改时间或正文里的几个字吗？可以说“文件名是蓝鲸预算”。' };
    }
    return { report: true, query: keyword, day, contains, pick, summary };
  }

  // A prompt for a filename is not permission to use the next chat message as a query.
  function fileClue(text) {
    const named = text.match(/^(?:文件名|文档名|名字|关键词)(?:是|叫做?|为|[：:])\s*(.+)$/);
    if (named) return reportQuery(named[1], true);
    if (/^[「“《『"].+[」”》』"]$/.test(text)) return reportQuery(text, true);
    if (/^(?:怎么|如何|为什么|什么|别|不|打开|取消|提醒|记下|专注|讲个|聊聊|解释|翻译)|提醒我|叫我|喊我|不想|(?:吗|呢|怎么样|如何|什么|怎么办)$/.test(text)) return null;
    const when = text.match(dayPattern)?.[0];
    const dateOnly = when && /^(?:我)?(?:写|做|修改|编辑|保存|创建|整理|起草)?(?:过|了)?(?:的)?$/.test(text.slice(when.length));
    if (!dateOnly && !fileCue.test(text) &&
        !/^(?:名为|叫做|正文|内容|文中|里面|包含|提到|写着|含有)/.test(text)) return null;
    return reportQuery(text, true);
  }

  function chooseReport(input, previous, number) {
    if (previous?.kind !== 'files') return null;
    if (previous.lookup) {
      const lookup = { ...previous.lookup, report: true, summary: previous.summary, follow: previous.follow };
      if (/^(?:换个|换一个|选个|选另一个)(?:文件夹|目录)(?:再)?(?:找找|查找|找|搜搜|搜|查)(?:一下)?$/.test(input)) {
        return { ...lookup, pick: true, scope: undefined };
      }
      const clue = input.replace(/^(?:我记得|好像|应该是|我印象中)[，,\s]*/, '').replace(/^(?:那份|它)(?=里面|正文|内容)/, '');
      const hint = clue.match(bodyCue);
      if (hint && /^(?:正文|内容|文中|里面|包含|提到|写着|含有)/.test(clue) && !/[，,。；;！!？?]/.test(hint[1])) {
        return { ...lookup, contains: unquote(hint[1]), pick: false };
      }
      const period = input.replace(/^(?:再找|改成|换成|只看|是)/, '').replace(/(?:写的|做的|的)$/, '');
      if (Object.hasOwn(reportDays, period)) return { ...lookup, day: reportDays[period], pick: false };
    }
    const reveal = /^(?:打开(?:它的|文件)?所在(?:文件夹|目录|位置)|在文件夹中显示|定位(?:一下)?(?:这份|这个|它|文件|第[1-8一二两三四五六七八](?:个|份|篇|条)?)?)$/.test(input);
    const selected = input.match(/^(?:就|选|选择|用|看|定位)?(?:帮我)?(?:总结|概括|归纳)?(?:一下)?第?([1-8一二两三四五六七八])(?:个|份|篇|条)?(?:[，,]?(?:再)?(?:帮我)?(?:总结|概括|归纳)(?:一下)?)?$/);
    const refer = /^(?:再|继续)?(?:总结|归纳|概括|提炼)(?:一下|下)?(?:它|这份|这篇|这个|重点|要点)?(?:吧)?$/.test(input);
    if (!selected && !refer && !reveal) return null;
    const index = selected ? number(selected[1]) - 1 : previous.index ?? 0;
    if ((!selected && previous.index == null && previous.files.length > 1) || !previous.files[index]) {
      return { report: true, repeat: true, reply: previous.files.length ? '请从刚才列出的文件里选一个，例如“第一份”。' : '没有匹配的文件。可以说“换个文件夹找”。' };
    }
    return { report: true, file: previous.files[index], reveal, lookup: previous.lookup,
      selection: { files: previous.files, index, until: previous.until },
      follow: reveal ? undefined : previous.follow, summary: !reveal && (previous.summary || refer || /总结|归纳|概括/.test(input)) };
  }

  function createSession({ parseAction, number, now = Date.now }) {
    // Each draft has its own identity and deadline. A numbered menu holds the
    // exact objects shown to the user, even if an earlier entry later expires.
    const recent = new Set();
    let active, choosing, unstarted;
    // Only the user's very next explicit response can authorize this one unsent step.
    function offerReminder(step) {
      if (step?.type !== 'reminder') return;
      unstarted = { step, until: now() + FOLLOWUP_MS };
    }
    const pending = s => s.kind === 'time' || s.kind === 'file_hint' || (s.kind === 'files' && s.index == null);
    const byTopic = topic => [...recent].filter(s => s.topic === topic);
    function forgetKind(kind) {
      for (const state of recent) if (state.kind === kind) recent.delete(state);
    }
    function remember(topic, state) {
      active = { ...state, topic };
      recent.add(active);
    }
    // Only keep the last acknowledged result of each kind. Never store a
    // runnable command from free text or replay one on a bare reference.
    function noteApp(action) {
      forgetKind('app');
      if (!['open_app', 'open_custom_app'].includes(action?.type)) return;
      const id = action.type === 'open_app' ? action.args.app : action.args.id;
      const name = action.label.replace(/^打开\s*/, '');
      if (id && name) remember('应用', { kind: 'app', type: action.type, id, name, until: now() + FOLLOWUP_MS });
    }
    function noteTask(task) {
      forgetKind('task');
      if (task?.id && !task.done) remember('待办', { kind: 'task', id: task.id, text: task.text,
        dueAt: task.dueAt, until: now() + FOLLOWUP_MS });
    }
    function noteFocus(until) {
      if (until && byTopic('专注')[0]?.until === until) return;
      forgetKind('focus');
      if (until > now()) remember('专注', { kind: 'focus', until });
    }
    function pause() { active = choosing = unstarted = undefined; }
    function reset() { pause(); recent.clear(); }
    function describe(state) {
      if (state.kind === 'time') return state.steps.map(step =>
        step.timer ? '设置倒计时' : step.type === 'missing_time' ? '提醒你「' + step.text + '」' : step.label).join('，再');
      if (state.kind === 'saved') return '已保存的提醒';
      if (state.kind === 'app') return '应用「' + state.name + '」';
      if (state.kind === 'task') return '待办「' + state.text + '」';
      if (state.kind === 'focus') return '正在进行的专注计时';
      const file = state.files?.[state.index];
      if (file) return '文件「' + file.name + '」';
      const query = state.query || state.lookup?.query;
      return [(state.pick ? '在所选文件夹里' : '') + '找文件' + (query ? '「' + query + '」' : ''),
        state.summary && '总结', state.follow?.label].filter(Boolean).join('，再');
    }
    function menu(states) {
      active = undefined;
      choosing = states;
      const list = states.map((s, i) => (i + 1) + '. ' + describe(s)).join('\n');
      const report = states.some(s => s.topic === '文件');
      const question = report && states.some(s => s.topic === '提醒') && states.every(s => /^(文件|提醒)$/.test(s.topic))
        ? '你指的是提醒还是文件？' : '你指哪一项？';
      return { report, reply: question + '请说序号，例如“第一个”。选好前没执行任何操作。\n' + list };
    }
    function recall(state) {
      active = state;
      if (state.kind === 'app') return { reply: '刚才打开的是「' + state.name + '」。' };
      if (state.kind === 'task' || state.kind === 'focus') return { inspect: state };
      if (state.kind === 'saved') return { inspectReminder: true, target: state.target };
      if (state.kind === 'time') {
        return { reply: '刚才要' + describe(state) + '。多久后提醒你？' };
      }
      if (state.kind === 'file_hint') return { report: true, reply: state.reply };
      const file = state.files[state.index];
      if (file) return { report: true, reply: '当前是「' + file.name + '」。可以说“总结一下”或“打开所在文件夹”。' };
      if (!state.files.length) return { report: true, reply: '刚才没找到匹配项。可以补充线索或说“换个文件夹找”。' };
      const list = state.files.map((f, i) => (i + 1) + '. ' + f.name).join('\n');
      const next = [state.summary && '总结', state.follow?.label].filter(Boolean).join('，再');
      return { report: true, reply: '请选一份文件' + (next ? '，选好后' + next : '') + '。\n' + list };
    }
    function recallTopic(topic) {
      const states = byTopic(topic);
      if (!states.length) return { report: topic === '文件', reply: '没找到两分钟内的' + topic + '记录，请再说一次。' };
      return states.length === 1 ? recall(states[0]) : menu(states);
    }
    function selectDraft(input, choices) {
      if (stop.test(input)) return { reply: '好，已退出选择，没执行操作。原来的任务都没动。' };
      const ordinal = input.match(/^(?:选|选择|就)?第?(\d{1,3}|[一二两三四五六七八九十]{1,3})(?:个|项|条|件|份)?$/);
      const topic = /^(提醒|应用|待办|专注)$/.test(input) ? input : input === '闹钟' ? '提醒' : /^(?:文件|资料|文档)$/.test(input) ? '文件' : '';
      const name = input.replace(/(?:那个|那条|的提醒)$/, '');
      const matches = ordinal ? [choices[number(ordinal[1]) - 1]].filter(Boolean) :
        choices.filter(s => topic ? s.topic === topic : s.kind === 'time' && s.steps[s.index].text === name);
      if (!ordinal && !topic && !matches.length && !duration.test(input.replace(/(?:以后|之后|后)$/, ''))) return null;
      if (choices.some(s => !recent.has(s))) return { reply: '列表里有任务已过期。请说“接着做”重新选择。' };
      if (matches.length === 1) return recall(matches[0]);
      return menu(matches.length ? matches : choices);
    }
    function resume(input, previous, wasChoosing) {
      if (wasChoosing) {
        const selected = selectDraft(input, wasChoosing);
        if (selected) return selected;
      }
      if (/^(?:刚才|刚刚)(?:的)?(?:那个|这个)?(?:应用|软件|程序)(?:是什么|是哪个|呢)?$/.test(input)) return recallTopic('应用');
      if (/^(?:切回|切换到|重新打开|再打开|打开)(?:刚才|刚刚)(?:的)?(?:那个)?(?:应用|软件|程序)(?:吧)?$/.test(input) ||
          (previous?.kind === 'app' && /^(?:切回它|再打开它|再打开一次)$/.test(input))) {
        const app = byTopic('应用')[0];
        if (!app) return recallTopic('应用');
        const command = parseAction('打开' + app.name);
        if (command?.type !== app.type || (app.type === 'open_app' ? command.args.app : command.args.id) !== app.id) {
          forgetKind('app');
          return { reply: '应用记录已变更，请重新说要打开的应用名。' };
        }
        return { actions: [command] };
      }
      if (/^(?:刚才|刚刚)(?:的)?(?:那条|那个)?(?:待办|任务)(?:是什么|呢)?$/.test(input)) return recallTopic('待办');
      if (/^(?:(?:刚才|刚刚)(?:的)?(?:那条|那个)?(?:待办|任务)(?:已?做完了|完成了|搞定了)|(?:完成|划掉|标记完成)刚才的?(?:那条)?待办)$/.test(input) ||
          (previous?.kind === 'task' && /^(?:做完了|完成了|搞定了|标记完成)$/.test(input))) {
        const task = byTopic('待办')[0];
        return task ? { inspect: task, complete: true } : recallTopic('待办');
      }
      if (/^(?:刚才的专注|(?:刚才的)?专注(?:计时)?(?:还剩多久|还剩几分钟|剩余时间|还有多久))$/.test(input) ||
          (/^(?:还剩多久|还剩几分钟|还有多久|还剩多长时间)$/.test(input) && byTopic('专注').length)) return recallTopic('专注');
      const extend = input.match(/^(专注(?:计时)?)?(?:再加|加长|延长|再延长)\s*(.+?)吧?$/);
      if (extend && (extend[1] || previous?.kind === 'focus') && duration.test(extend[2])) {
        const timer = byTopic('专注')[0];
        if (!timer) return recallTopic('专注');
        const minutes = delayMs(extend[2], number) / 60000;
        if (!Number.isInteger(minutes) || minutes < 1 || minutes > 120) {
          active = timer;
          return { reply: '请用整分钟延长专注，每次至少一分钟，最多 120 分钟。' };
        }
        return { inspect: timer, minutes };
      }
      if (/^(?:刚才|刚刚)(?:的)?(?:那个|那条)?(?:提醒|闹钟)$/.test(input)) return recallTopic('提醒');
      if (/^(?:刚才|刚刚)(?:的)?(?:那份|那个)?(?:文件|资料|文档)$|^刚才那份$/.test(input)) return recallTopic('文件');
      if (/^(?:再)?(?:换一个|换一份|换个|下一份|下一个)(?:文件|文档|资料)?(?:吧)?$/.test(input)) {
        const state = byTopic('文件').find(s => s.kind === 'files');
        if (!state || state.kind !== 'files' || (!/份|文件|文档|资料/.test(input) && previous !== state)) {
          return { reply: '要换哪一个？如果是文件，可以说“刚才的文件”。' };
        }
        active = state;
        if (state.index == null) return recall(state);
        if (!state.files[state.index + 1]) return { report: true, reply: '已经是最后一份了。可以按序号选择，或换个文件夹找。' };
        state.index++;
        return recall(state);
      }
      const unfinished = /^(?:接着做|继续做|接着来|继续刚才的|接着做刚才的)(?:吧)?$/.test(input);
      if (!unfinished && !/^(?:刚才|刚刚)(?:的)?(?:那个|那件事)(?:呢)?$/.test(input)) return null;
      const states = unfinished ? [...recent].filter(pending) : [...recent];
      if (!states.length) return { reply: '没有能接着处理的任务。请再说一下要做什么。' };
      return states.length === 1 ? recall(states[0]) : menu(states);
    }
    function parseStep(text) {
      const input = trim(text)
        .replace(/^过(.{1,16}?(?:秒钟?|分钟|分|小时|钟头))\s*(?=再?(?:提醒|叫我|喊我))/, '$1后')
        .replace(/^(提醒我|叫我|喊我)\s*过/, '$1');
      const timerText = input.replace(/[，,\s]*(?:吧|呗|呀|啊|好吗|可以吗|谢谢你?)$/, '').trim();
      const timer = timerAfter.exec(timerText) || timerBefore.exec(timerText);
      if (timer) return makeTimer(timer[1], number);
      if (needsTimer.test(timerText)) return { type: 'missing_time', timer: true, text: '倒计时' };
      const match = timeFirst.exec(input) || verbFirst.exec(input);
      if (match) return reminder(match[1], cleanBody(match[2]), number);
      const focus = input.match(/^(?:开始|进入|开启)?专注\s*(.+?)(?:吧|呗)?$/);
      if (focus) {
        const mins = delayMs(focus[1], number) / 60000;
        if (Number.isInteger(mins) && mins) return parseAction('专注' + mins + '分钟');
      }
      // Resolve everyday foreground requests against the same local allowlist.
      const foreground = input.match(/^(?:把|将)?(.{1,36}?)(?:调出来|叫出来|拉到前台|切到前台|切回前台|放到前台)(?:吧|一下|好吗)?$/)
        || input.match(/^(?:切回|切换到|唤起|调出|开下)(.{1,36}?)(?:吧|好吗)?$/);
      if (foreground && !/^(?:别|不要|不用|不必|怎么|如何|假如|如果)/.test(input)) {
        const app = parseAction('打开' + foreground[1].trim());
        if (app?.type === 'open_app' || app?.type === 'open_custom_app') return app;
      }
      const action = parseAction(text) || (input !== text && parseAction(input));
      if (action) return action;
      // ASR inserts pauses in short commands. Only accept an exact approved app.
      const spoken = input.replace(/^(?:嗯|呃|那个)[，,\s]+/, '')
        .replace(/[，,\s]*(?:谢谢你?|麻烦了|好吗|好不好|行吗|可以吗|吧|呗|呀|啊)$/, '')
        .replace(/^(?:帮我|给我|麻烦你|请你|请)[，,\s]*/, '');
      const open = spoken.match(/^(?:打开|启动|开|运行)(?:一下|个|下)?[，,\s]*(?:我的|那个|这个)?([一-龥a-zA-Z0-9 .+-]{1,36})$/)
        || spoken.match(/^(?:把|将)?(?:我的|那个|这个)?([一-龥a-zA-Z0-9 .+-]{1,36}?)[，,\s]*(?:能不能|可以|麻烦你?|请你?)?(?:帮我|给我|替我|帮忙)?[，,\s]*(?:打开|启动|运行|开|调出来|切到前台)(?:一下|下)?$/)
        || spoken.match(/^(?:切到|切回到|切换至|调出|唤起)(?:我的|那个|这个)?([一-龥a-zA-Z0-9 .+-]{1,36})$/);
      if (open) {
        const name = open[1].trim().replace(/([一-龥])\s+(?=[一-龥])/g, '$1');
        const app = parseAction('打开' + name);
        if (app?.type === 'open_app' || app?.type === 'open_custom_app') return app;
      }
      const ask = missingTime.exec(input);
      if (ask && ask[1].trim() !== '我' && !/[点时秒:：\d]|分钟|今天|明天|后天|周[一二三四五六日天末]|星期|下周|下月|多久|什么时候|一会儿?|过会|等会|今晚|明早|下午|晚上|中午|早上|之前|之后/.test(ask[1])) {
        const body = cleanBody(ask[1]);
        if (body) return { type: 'missing_time', text: body };
      }
      return null;
    }

    // Only tool calls can propose a plan. Reparse every step using local rules.
    function proposal(commands) {
      if (!Array.isArray(commands) || !commands.length || commands.length > MAX_STEPS) return null;
      const actions = [];
      for (const cmd of commands) {
        if (typeof cmd !== 'string' || cmd.length > 150 || /[\x00-\x1f\u202a-\u202e\u2066-\u2069]/.test(cmd)) return null;
        const step = parseStep(cmd);
        if (!step || !permitted.has(step.type) || (step.args.text || '').length > 120) return null;
        actions.push(step);
      }
      return actions;
    }

    function plan(raw) {
      for (const state of recent) if (now() >= state.until) recent.delete(state);
      let previous = recent.has(active) ? active : undefined;
      const pendingReminder = unstarted;
      const wasChoosing = choosing;
      pause();
      if (typeof raw !== 'string' || !raw.trim() || raw.length > 2400 || /[\r\n]/.test(raw)) return null;
      let input = trim(raw);
      if (pendingReminder && pendingReminder.until > now() && stop.test(input)) {
        return { reply: pendingReminder.step.timer ? '好，不启动倒计时。' : '好，不补设提醒了。' };
      }
      if (/^(?:只|就|单独)(?:帮我)?(?:设|设置|加|设个)(?:那个|刚才的)?(?:提醒|倒计时|计时器)(?:吧|就行)?$/.test(input)) {
        if (!pendingReminder || pendingReminder.until <= now() ||
            Boolean(pendingReminder.step.timer) !== /倒计时|计时器/.test(input)) {
          return { reply: '没有待补设的这项任务，请重新说一下时间和内容。' };
        }
        return { actions: [pendingReminder.step] };
      }
      if (timerQuery.test(input)) return { timerStatus: true };
      if (timerCancel.test(input)) return { timerCancel: true };
      if (/^(?:取消|停止)(?:最先|最近|最早)到期的(?:倒计时|计时器)$/.test(input)) return { timerCancel: 'soonest' };
      if (/^(?:还剩多久|还剩几分钟|还剩多长时间|还有多久)$/.test(input) &&
          (!byTopic('专注').length || previous?.timer)) return { timerStatus: true };
      const recalled = resume(input, previous, wasChoosing);
      if (recalled) return recalled;
      if (!previous && recent.size && stop.test(input)) {
        if (recent.size > 1) return menu([...recent]);
        reset();
        return { reply: '好，不再继续。已保存的提醒没动。' };
      }
      if (/^(?:取消|把|将)?(?:刚才|刚刚)(?:的)?那个/.test(input) && (undoLast.test(input) || relativeEdit.test(input))) {
        const targets = [...recent].filter(s => pending(s) || s.kind === 'saved');
        if (targets.length > 1) return menu(targets);
      }
      if (/^(?:把|将|取消)?(?:刚才|刚刚)(?:的)?(?:那个|那条)?(?:提醒|闹钟)/.test(input)) {
        const reminders = byTopic('提醒');
        if (reminders.length > 1) return menu(reminders);
        previous = reminders[0];
      }
      if (/^(?:别找了|不用找了|取消查找|取消搜索|不用查了)$/.test(input) ||
          ((previous?.kind === 'file_hint' || previous?.kind === 'files') &&
            (stop.test(input) || /^(?:刚才|刚刚)(?:的)?(?:那个|那份)(?:不用了|算了|取消吧?)$/.test(input)))) {
        const files = byTopic('文件');
        if (previous?.topic !== '文件' && files.length > 1) return menu(files);
        const target = previous?.topic === '文件' ? previous : files[0];
        recent.delete(target);
        return { report: true, reply: target?.kind === 'file_hint' ? '好，没查找。' : '好，不再处理这份资料。' };
      }
      if (/^(?:总结|概括|归纳|定位)(?:一下)?(?:刚才|刚刚)(?:的)?那份(?:文件|文档|资料)?$/.test(input)) {
        previous = byTopic('文件').find(s => s.kind === 'files');
        if (!previous) return recallTopic('文件');
        input = input.startsWith('定位') ? '定位这份' : '总结这份';
      }
      if (previous?.kind === 'time') {
        if (stop.test(input) || undoLast.test(input)) {
          recent.delete(previous);
          return { reply: '好，没执行。' };
        }
        const delay = input.replace(/^(?:就|改成|过|在)/, '').replace(/(?:以后|之后|后)?(?:吧|就行)?$/, '').trim();
        if (duration.test(delay)) {
          const draft = previous.steps[previous.index];
          const step = draft.timer ? makeTimer(delay, number) : reminder(delay, draft.text, number);
          if (step.reply) {
            active = previous;
            return step;
          }
          recent.delete(previous);
          previous.steps[previous.index] = step;
          return { actions: previous.steps };
        }
      }
      // A subsequent reminder must come from the user's sentence, never from the document.
      const selection = chooseReport(input, previous, number);
      if (selection) {
        if (selection.repeat) active = previous;
        else recent.delete(previous);
        return selection;
      }
      const tail = input.match(/^(.*?)[，,；;。]\s*(?:然后再?|再|接着|顺便)?\s*([^，,；;。]*(?:提醒我|叫我|喊我).*)$/);
      const search = tail ? tail[1] : input;
      const fresh = reportQuery(search);
      // A new, self-contained search must not inherit a pending reminder.
      const hint = previous?.kind === 'file_hint' && !fresh;
      const filePlan = fresh || (hint && !parseStep(input) && !followReminder(input, null, number) && fileClue(search));
      if (filePlan) {
        if (hint) { filePlan.summary ||= previous.summary; filePlan.pick ||= previous.pick; }
        const follow = tail ? parseStep(tail[2]) : hint ? previous.follow : undefined;
        if (tail && follow?.type !== 'reminder') {
          return { report: true, reply: '请给提醒加上明确的时长，例如“总结周报，再半小时后提醒我发给经理”。' };
        }
        if (hint) recent.delete(previous);
        if (filePlan.ask) {
          if (follow) filePlan.reply += '等' + (filePlan.summary ? '总结完成' : '找到文件') + '后再设提醒。';
          remember('文件', { kind: 'file_hint', pick: filePlan.pick, summary: filePlan.summary, follow, reply: filePlan.reply, until: hint ? previous.until : now() + FOLLOWUP_MS });
          const drafts = byTopic('文件').filter(s => s.kind === 'file_hint');
          if (drafts.length > 1) return menu(drafts);
        } else if (follow) {
          filePlan.follow = follow;
        }
        return filePlan;
      }
      if (/^(?:别|不要|不用|不必|怎么|如何|为什么|如果|假如|假设)/.test(input) && /改成|改为|改到|推迟|延后|往后推/.test(input)) {
        return /^(?:别|不要|不用|不必)/.test(input) ? { reply: '好，没改提醒。' } : null;
      }
      const correction = followReminder(input, previous, number);
      if (correction) {
        if (correction.reply && previous?.kind === 'saved') active = previous;
        if (correction.target) recent.delete(previous);
        return correction;
      }
      // A clearly negated app clause does not negate an independent, timed reminder.
      const skip = input.match(/^(?:不用|不要|先别|别)([^，,；;。]{1,50})[，,；;。]\s*(.+)$/);
      if (skip) {
        const off = parseStep(skip[1]), on = parseStep(skip[2]);
        if (['open_app','open_custom_app'].includes(off?.type) && on?.type === 'reminder' &&
            !separator.test(skip[2]) && !/[，,；;。].*(?:发送|打开|取消|别|不要|不用)/.test(skip[2])) return { actions: [on] };
      }
      const cancel = cancellation(input);
      if (cancel) return cancel;
      if (/^(?:别|先别|不要|不用|不必|不想|千万别|怎么|如何|假如|如果|假设|为什么|能教我|帮我解释)/.test(input)) {
        if (/^(?:别|先别|不要|不用|不必|不想|千万别).{0,16}(?:提醒我|叫我|喊我|打开|启动|锁屏|截图)/.test(input)) {
          return { reply: '好，我没操作。' };
        }
        return null;
      }
      // Content in a note or reminder belongs to that item, never run it as commands.
      const first = parseStep(raw);
      if (first && first.type !== 'missing_time') {
        return first.reply ? first : { actions: [first] };
      }
      if (/^(?:记住|别忘了|后台做|后台任务|交给后台|翻译|总结|解释|转述)/.test(input)) return null;
      const firstClause = input.match(/^(.{1,64}?)(?:[，,。；;]|然后|接着|再)(.+)$/);
      if (firstClause && ['open_app','open_custom_app'].includes(parseStep(firstClause[1])?.type)) {
        const clauses = firstClause[2].split(/[，,。；;]|然后|接着/);
        if (clauses.some(s => /^(?:再|顺便|并且)?(?:帮我)?(?:给.{1,16}?)?(?:发消息|发送|发微信|发邮件)/.test(trim(s)))) {
          return { reply: '我不能代发消息，前面的操作也没执行。' };
        }
      }
      let parts = first ? [input] : input.split(separator);
      // Never split a note or reminder body into executable commands. Without a
      // connector the left side must be a complete, allowlisted app command.
      if (!first && parts.length === 1) {
        const pair = input.match(/^(.{1,64}?)(?:[，,。；;]\s*|(?=(?:过)?(?:半|[一二两三四五六七八九十\d]+)个?(?:分钟|小时|秒)后))(.+)$/);
        if (pair) {
          const app = parseStep(pair[1]);
          if (['open_app','open_custom_app'].includes(app?.type)) {
            const next = parseStep(pair[2]);
            if (next?.reply && /提醒时间|倒计时可设|提醒内容超过/.test(next.reply)) return next;
            if (['reminder','missing_time'].includes(next?.type)) parts = [pair[1],pair[2]];
          }
        }
      }
      if (parts.length > MAX_STEPS) return parseStep(parts[0]) ? { reply: '一次最多能处理四步，请分开说。' } : null;
      if (!first && parts.length === 1) return null;
      const steps = first ? [first] : parts.map(parseStep);
      if (steps.some(step => !step)) return null;
      const error = steps.find(step => step.reply);
      if (error) return error;
      const missing = steps.filter(step => step.type === 'missing_time');
      if (missing.length > 1) return { reply: '请分别告诉我每件事要多久后提醒。' };
      if (missing.length) {
        remember('提醒', { kind: 'time', steps, index: steps.indexOf(missing[0]), until: now() + FOLLOWUP_MS });
        const drafts = byTopic('提醒').filter(s => s.kind === 'time');
        if (drafts.length > 1) return menu(drafts);
        if (missing[0].timer) return { reply: '要倒计时多久？' };
        return { reply: '多久后提醒你「' + missing[0].text + '」？' + (steps.length > 1 ? '我先等你补好时间再一起做。' : '') };
      }
      return { actions: steps };
    }
    // Track only an acknowledged result, never a proposed or rejected action.
    function noteReminder(item) {
      forgetKind('saved');
      if (item?.id && Number.isFinite(item.dueAt)) {
        remember('提醒', { kind: 'saved', timer: item.kind === 'timer', target: { id: item.id, dueAt: item.dueAt }, until: now() + FOLLOWUP_MS });
      }
    }
    // The main process authorizes only the latest result set. Preserve the
    // unfinished request, never an old file reference or folder permission.
    function retireFileList() {
      const old = byTopic('文件').find(s => s.kind === 'files');
      if (!old) return;
      recent.delete(old);
      if (!pending(old) || old.until <= now()) return;
      const draft = { topic: '文件', kind: 'file_hint', query: old.lookup?.query,
        pick: Boolean(old.lookup?.chosen), summary: old.summary, follow: old.follow, until: old.until };
      draft.reply = '之前要' + describe(draft) + '。原列表已失效，请重新说文件名或正文线索。';
      recent.add(draft);
    }
    function noteFiles(files, summary, follow, lookup) {
      retireFileList();
      remember('文件', { kind: 'files', lookup, files: files.slice(0, 8), summary, follow, until: now() + FOLLOWUP_MS });
    }
    function noteSelection(file, lookup, selection) {
      retireFileList();
      const chosen = selection || { files: [file], index: 0, until: now() + FOLLOWUP_MS };
      remember('文件', { kind: 'files', lookup, ...chosen });
    }
    return { plan, proposal, offerReminder, noteReminder, noteFiles, noteSelection, noteApp, noteTask, noteFocus, pause, reset };
  }

  async function runSteps(actions, execute, sleep = ms => new Promise(resolve => setTimeout(resolve, ms))) {
    const messages = [];
    let sentControl = false;
    for (const step of actions) {
      const control = !['task_add', 'focus_start', 'reminder'].includes(step.type);
      if (control && sentControl) await sleep(1250);
      let result;
      try { result = await execute(step); }
      catch { result = { ok: false, message: '未能确认「' + step.label + '」的执行结果。' }; }
      messages.push(result.message);
      if (!result.ok || (result.verified === false && messages.length < actions.length)) {
        if (messages.length < actions.length) messages.push('后续操作未执行。');
        return { ok: false, failedStep: step, message: messages.join(' ') };
      }
      if (control) sentControl = true;
    }
    return { ok: true, message: messages.join(' ') };
  }

  // On a desktop request, only execution receipts may report success. Model
  // text is not a receipt, even if it is phrased as a confident confirmation.
  function needsControlReceipt(text) {
    if (typeof text !== 'string' || /[\r\n]/.test(text)) return false;
    const input = trim(text).replace(/^(?:你|请你|帮我|麻烦你|给我|替我|我想要?|我要|能不能|请|现在|赶紧|再|先|直接|能|可以|把|将|去|来|一下|[，,\s])+/,'');
    if (!input || /^(?:怎么|怎样|如何|为什么|能否教|教我|举例|翻译|解释|总结|假设|如果|写|分析|别|不要|不用|不能|不想)/.test(input) ||
        /(?:快捷键|是什么意思|怎么|如何|什么原因|为什么|教程|的方法|失败了怎么办|打不开|没反应)/.test(input)) return false;
    if (/^(?:设置?|定|开(?:启)?|启动|开始|来|建|加)(?:一?个)?(?:.{0,12}的)?(?:倒计时|计时器|闹钟)|^(?:倒计时|计时器|计时)\s*(?:\d|半|[一二三四五六七八九十])/.test(input)) return true;
    return /^(?:打开|开一下|开下|开个|启动|开启|唤起|调出|切回|切(?:换)?到|关掉|关闭|退出|最小化|最大化|显示桌面|截屏|截图|截个[图屏]|锁屏|锁定电脑|静音|取消静音|播放|暂停|上一首|下一首|切歌|调大|调小|调高|调低|open\b|launch\b|start\b|mute\b|pause\b)/i.test(input) ||
      /^.{1,35}(?:打开|启动|关掉|关了|关闭|调出来|调出|拉到前台|切到前台|退出来|最小化|最大化|调(?:到|成|大|小|高|低)|静音|截屏|暂停|播放)(?:一下|下|了|吧|吗|呀|呗|点|一点|[0-9]+%?)*$/.test(input) ||
      /^(?:系统|电脑)?(?:音量|声音).{0,12}(?:大|小|高|低|关|开|调|%)/.test(input);
  }

  function plainReply(text, content) {
    if (!needsControlReceipt(text)) return content;
    const reply = String(content || '').trim();
    if (reply.length < 120 && /^(?:请问|你想|你要|需要我|哪个|哪一个|具体是|要打开)/.test(reply) &&
        /[?？]$/.test(reply) && !/已经|已帮|搞定|完成|好了|打开了/.test(reply)) return reply;
    return '这次没有执行电脑操作。请说具体的应用名和动作，例如“打开微信”。';
  }

  return { createSession, selectReminders, runSteps, needsControlReceipt, plainReply };
});
