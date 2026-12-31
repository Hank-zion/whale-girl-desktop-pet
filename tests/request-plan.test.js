const { test } = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const fs = require('node:fs');
const path = require('node:path');
const requests = require('../src/request-plan');
const { parseAction } = require('../src/action-parser');
const read = file => fs.readFileSync(path.join(__dirname, '../src', file), 'utf8').replace(/\r\n/g, '\n');
const renderer = read('renderer.js');
const main = read('main.js');
function block(source, a, b) {
  const start = source.indexOf(a);
  const end = source.indexOf(b, start + 1);
  assert.ok(start >= 0 && end > start, a);
  return source.slice(start, end);
}
function fn(source, name) {
  const i = source.indexOf('function ' + name + '(');
  assert.ok(i >= 0, name);
  return source.slice(source.slice(i - 6, i) === 'async ' ? i - 6 : i, source.indexOf('\n}', i) + 2);
}
const number = vm.runInNewContext(block(renderer, 'const CN_NUMBERS =', 'function playReminderChime(') + '\nparseChineseNumber');
const session = (now = Date.now) => requests.createSession({ parseAction, number, now });

test('口语和中文数词直接命中本地动作', () => {
  const s = session();
  assert.equal(s.plan('麻烦你把微信打开一下吧').actions[0].args.app, 'wechat');
  assert.equal(s.plan('你能帮我打开计算器吗').actions[0].args.app, 'calculator');
  assert.equal(s.plan('专注半个小时').actions[0].args.minutes, 30);
  assert.equal(s.plan('大肥鱼，过二十五分钟再提醒我喝水').actions[0].args.ms, 1500000);
  assert.equal(s.plan('notebook'), null);
});

test('复合委托保持顺序，提醒内容不带称呼和其他命令', () => {
  const p = session().plan('小深，帮我先打开微信，再提醒我半小时后回消息。');
  assert.deepEqual(p.actions.map(a => a.type), ['open_app', 'reminder']);
  assert.deepEqual(p.actions[1].args, { ms: 1800000, text: '回消息' });
});

test('补时间前不执行前半句，补完只执行一次', () => {
  const s = session();
  assert.match(s.plan('打开微信，再提醒我回消息').reply, /多久/);
  assert.deepEqual(s.plan('十分钟后').actions.map(a => a.type), ['open_app', 'reminder']);
  assert.equal(s.plan('十分钟后'), null);
});

test('过期、换话题或撤回后不再沿用旧请求', () => {
  let now = 0;
  const s = session(() => now);
  s.plan('提醒我开会');
  now += 120001;
  assert.equal(s.plan('半小时后'), null);
  s.plan('提醒我开会');
  s.plan('今天天气如何');
  assert.equal(s.plan('半小时后'), null);
  s.plan('提醒我开会');
  assert.match(s.plan('算了').reply, /没执行/);
  assert.equal(s.plan('半小时后'), null);
});

test('否定、引用、疑问、任务正文和未能完全解析的句子不能触发开应用', () => {
  for (const q of ['不要打开微信', '不用十分钟后提醒我喝水', '如何打开微信', '举例：打开微信再打开记事本',
    '明天提醒我打开微信', '帮我翻译：十分钟后提醒我开会', '记一下 打开微信再打开记事本',
    '打开微信，再发消息给别人', '打开微信，再提醒我明天开会', '怎么取消喝水提醒', '提醒我十分钟后打开微信']) {
    const p = session().plan(q);
    assert.ok(!p?.actions?.some(a => a.type === 'open_app'), q);
    assert.equal(p?.cancel, undefined, q);
  }
});

test('超出时间限制的提醒不启动任何一步', () => {
  for (const q of ['1秒后叫我', '200小时后提醒我', '打开微信再提醒我0分钟后起床']) {
    assert.match(session().plan(q).reply, /7 天/, q);
  }
});

test('同名或模糊的取消请求不清空列表', () => {
  const list = [{ text: '喝水' }, { text: '开会' }];
  const select = q => requests.selectReminders(session().plan(q), list);
  assert.deepEqual(select('取消喝水的提醒').items, [list[0]]);
  assert.equal(select('取消所有提醒').items.length, 2);
  assert.ok(select('取消提醒').reply);
  assert.ok(select('取消吃饭提醒').reply);
  list.push({ text: '喝水' });
  assert.ok(select('取消喝水提醒').reply);
});

test('计划只能包含一到四个允许的步骤，有一项非法则整组拒绝', () => {
  const s = session();
  for (const p of [null, [], ['打开微信', '删除文件'], ['锁屏'], ['截图'], ['打开 https://example.com'],
    ['提醒我开会'], ['打开微信\n启动记事本'], ['打开微信', {type:'open_app'}], Array(5).fill('打开微信')]) {
    assert.equal(s.proposal(p), null);
  }
  assert.equal(s.proposal(['打开计算器', '专注25分钟', '记一下 交周报', '半小时后提醒我喝水']).length, 4);
});

test('连续控制遵守主进程间隔，遇到失败立即停止并保留前一步结果', async () => {
  const seen = [];
  const actions = session().plan('打开微信再打开记事本然后专注25分钟').actions;
  const result = await requests.runSteps(actions, async a => {
    seen.push(a.args.app);
    return a.args.app === 'wechat' ? { ok: true, message: '已打开微信' } : { ok: false, message: '启动失败' };
  }, ms => seen.push(ms));
  assert.deepEqual(seen, ['wechat', 1250, 'notepad']);
  assert.equal(result.ok, false);
  assert.match(result.message, /已打开微信.*失败.*未执行/);
});

function fakeRenderer(allowed = true) {
  const events = [];
  const noop = () => {};
  const pet = {
    setControlEnabled: noop,
    async runControlAction(a) { events.push(a.args.app); return { ok: true, verified: true, message: '已打开微信' }; },
    async addReminder(a) { events.push(a.text); return { ok: true, reminder: a }; },
    async listReminders() { return [{id:'a',text:'喝水'}, {id:'b',text:'开会'}]; },
    async cancelReminder(id) { events.push(id); return { ok: true }; }
  };
  const c = vm.createContext({
    window: { PetRequests: requests, pet }, parseLocalAction: parseAction, parseChineseNumber: number,
    formatTaskDue: () => '今天', life: { controlEnabled: true }, focusEndsAt: 0,
    async confirmControlAction(a) { events.push('确认 ' + (a.detail || a.label)); return allowed; },
    setBusy: noop, setQuickBusy: noop, speakReplies: false, showSpeech: noop, setQuickStatus: noop,
    addMessage: (role, msg) => {if (role === 'assistant') c.message = msg;},
    busy: false, quickBusy: false, isRecording: false, whaleCommand: () => '', isWalkCommand: () => false,
    elements: {chatInput: {style:{}}, quickInput: {focus:noop}, quickTalk:{classList:{contains:()=>true}}}
  });
  vm.runInContext(block(renderer, 'const requestSession =', 'function scrollToLatest()') +
    fn(renderer,'sendCurrentMessage') + '\n' + fn(renderer,'askFromQuick'), c);
  return { c, events };
}

test('真实聊天与语音入口共用一次补问，收到成功回执后再报告', async () => {
  const { c, events } = fakeRenderer();
  c.elements.chatInput.value = '打开微信，再提醒我回消息';
  await c.sendCurrentMessage();
  assert.deepEqual(events, []);
  assert.match(c.message, /多久/);
  await c.askFromQuick('半小时后', {voice:true});
  assert.deepEqual(events, ['wechat','回消息']);
  assert.match(c.message, /已打开微信.*已设好提醒/);
});

test('插入另一条电脑指令后接着做只重述缺项，补齐才执行一次，失败不重放', async () => {
  for (const enabled of [true, false]) {
    const { c, events } = fakeRenderer();
    c.elements.chatInput.value = '打开微信，再提醒我回消息';
    await c.sendCurrentMessage();
    await c.askFromQuick('打开计算器');
    assert.deepEqual(events, ['calculator']);
    await c.askFromQuick('接着做', { voice: true });
    assert.match(c.message, /微信.*回消息.*多久/);
    assert.deepEqual(events, ['calculator']);
    c.life.controlEnabled = enabled;
    await c.askFromQuick('半小时后');
    await c.askFromQuick('接着做');
    assert.match(c.message, /没有能接着/);
    assert.deepEqual(events, enabled ? ['calculator','wechat','回消息'] : ['calculator']);
  }
});

test('两件待补任务先消歧，切换聊天和语音后仍能依次补全', async () => {
  const { c, events } = fakeRenderer();
  c.window.pet.findReports = async q => {
    events.push(q.query);
    return { ok: true, files: [{ name: '项目周报.md', mtimeMs: 1, size: 3 }] };
  };
  await c.askFromQuick('提醒我开会');
  await c.askFromQuick('找个文件');
  await c.askFromQuick('接着做');
  assert.match(c.message, /提醒.*文件/);
  assert.deepEqual(events, []);
  c.elements.chatInput.value = '文件';
  await c.sendCurrentMessage();
  assert.match(c.message, /文件名/);
  await c.askFromQuick('昨天的周报', { voice: true });
  assert.deepEqual(events, ['周报']);
  await c.askFromQuick('接着做');
  assert.match(c.message, /开会.*多久/);
  await c.askFromQuick('十分钟后');
  assert.deepEqual(events, ['周报','开会']);
});

test('补文件名时插入已保存的提醒，刚才那个先问清，提醒核对原 ID 和时间', async () => {
  const { c, events } = fakeRenderer();
  const pet = c.window.pet;
  let reminder;
  pet.addReminder = async a => ({ ok: true, reminder: reminder = { ...a, id: 'r' } });
  pet.listReminders = async () => [{ ...reminder, id: 'other' }, reminder];
  pet.rescheduleReminder = async a => {
    events.push(a.id);
    return { ok: true, reminder: reminder = { ...reminder, dueAt: a.dueAt } };
  };
  await c.askFromQuick('找文件');
  await c.askFromQuick('半小时后提醒我喝水');
  assert.match(c.message, /已设好提醒/);
  await c.askFromQuick('刚才那个');
  assert.match(c.message, /提醒.*文件/);
  await c.askFromQuick('提醒');
  assert.match(c.message, /喝水/);
  assert.deepEqual(events, []);
  await c.askFromQuick('接着做');
  assert.match(c.message, /文件名/);
  await c.askFromQuick('把刚才的提醒改成十分钟后');
  assert.deepEqual(events, ['r']);
  reminder.dueAt++;
  await c.askFromQuick('刚才的提醒');
  assert.match(c.message, /变更/);
  await c.askFromQuick('改成半小时后');
  assert.match(c.message, /没找到/);
  assert.deepEqual(events, ['r']);
});

test('文件换一个仅切换选中项，保留原候选，不重复总结、设置提醒或播报文件名', async () => {
  const { c, events } = fakeRenderer();
  const pet = c.window.pet;
  const history = [], spoken = [];
  c.addMessage = (role, msg, opt = {}) => {
    if (opt.record !== false) history.push(msg);
    if (role === 'assistant') c.message = msg;
  };
  c.speakReplies = true;
  c.speakReply = msg => spoken.push(msg);
  pet.findReports = async () => ({ ok: true, files: ['甲.md','乙.md','丙.md'].map((name,index) =>
    ({ name, index, scope: 'scope', mtimeMs: 1, size: 1 })) });
  pet.summarizeReport = async f => { events.push(f.index); return { ok: true, content: '摘要' }; };
  pet.addReminder = async a => { events.push(a.text); return { ok: true, reminder: { ...a, id: 'r' } }; };
  await c.askFromQuick('找周报并总结，再半小时后提醒我检查');
  await c.askFromQuick('换一个');
  assert.match(c.message, /请选一份/);
  assert.deepEqual(events, []);
  await c.askFromQuick('第二份');
  assert.deepEqual(events, [1, '检查']);
  await c.askFromQuick('刚才的文件');
  assert.match(c.message, /乙\.md/);
  await c.askFromQuick('换一个', { voice: true });
  assert.match(c.message, /丙\.md/);
  await c.askFromQuick('换一个');
  assert.match(c.message, /最后一份/);
  assert.deepEqual(events, [1, '检查']);
  await c.askFromQuick('总结一下');
  assert.deepEqual(events, [1, '检查', 2]);
  await c.askFromQuick('第一份');
  assert.match(c.message, /甲\.md/);
  assert.deepEqual(history, []);
  assert.deepEqual(spoken, []);
});

test('暂停的任务必须显式唤回，召回不续期，撤回或重置后不能再执行', () => {
  let now = 0;
  const s = session(() => now);
  s.plan('提醒我开会');
  s.plan('今天天气如何');
  assert.equal(s.plan('十分钟后'), null);
  now = 119999;
  assert.match(s.plan('刚才那个').reply, /开会/);
  now++;
  assert.equal(s.plan('十分钟后'), null);
  assert.match(s.plan('接着做').reply, /没有能接着/);
  s.plan('提醒我开会');
  s.plan('找文件');
  s.plan('算了');
  assert.match(s.plan('接着做').reply, /开会/);
  s.plan('算了');
  assert.match(s.plan('接着做').reply, /没有能接着/);
  s.plan('提醒我喝水');
  s.reset();
  assert.match(s.plan('刚才那个').reply, /没有能接着/);
});

test('确认前不执行模型计划，拒绝不执行，非法计划不弹确认', async () => {
  const { c, events } = fakeRenderer(false);
  await c.confirmProposal(['打开微信', '删文件']);
  assert.equal(events.length, 0);
  await c.confirmProposal(['打开微信','10分钟后提醒我回消息']);
  assert.equal(events.length, 1);
  assert.match(events[0], /确认.*微信.*回消息/);
  const accepted = fakeRenderer();
  await accepted.c.confirmProposal(['打开微信', '10分钟后提醒我回消息']);
  assert.deepEqual(accepted.events.slice(1), ['wechat','回消息']);
});

test('控制关闭、已在专注、提醒写入失败均不冒报成功', async () => {
  const { c, events } = fakeRenderer();
  c.life.controlEnabled = false;
  await c.askFromQuick('打开微信，再提醒我半小时后开会');
  assert.match(c.message,/允许操作电脑.*没设.*只设提醒/);
  assert.deepEqual(events, []);
  c.focusEndsAt = 1;
  await c.askFromQuick('专注25分钟');
  assert.match(c.message,/没重开/);
  c.window.pet.addReminder = async () => ({ ok:false, error:'保存失败' });
  await c.askFromQuick('半小时后提醒我喝水');
  assert.equal(c.message,'保存失败');
});

test('取消提醒必须先确认，只提交目标 ID', async () => {
  const { c, events } = fakeRenderer();
  await c.askFromQuick('取消喝水提醒');
  assert.match(events[0],/确认.*喝水/);
  assert.deepEqual(events.slice(1),['a']);
  const denied = fakeRenderer(false);
  await denied.c.askFromQuick('取消所有提醒');
  assert.equal(denied.events.length,1);
});

test('模型工具只返回操作提案，不能直接执行旧工具或夹带第二个工具', async () => {
  const calls = [];
  let result;
  const c = vm.createContext({
    requestDeepSeekMessage: async ({ tools }) => {
      const names = tools.map(t=>t.function.name);
      assert.ok(names.includes('propose_actions') && !names.includes('open_app') && !names.includes('set_reminder'));
      return {message: { tool_calls:result.splice(0),content:'没有执行' }};
    },
    runAgentTool: async n => {calls.push(n);return {ok:true};}
  });
  vm.runInContext(block(main,'const AGENT_TOOLS =','function agentFilesRoot()')+fn(main,'runAgentLoop'),c);
  const plan = {function:{name:'propose_actions',arguments:JSON.stringify({commands:['打开微信']})}};
  result=[plan];
  assert.equal((await c.runAgentLoop([],{},'mock')).proposal[0],'打开微信');
  result=[plan,{function:{name:'remember'}}];
  assert.equal((await c.runAgentLoop([],{},'mock')).proposal,undefined);
  result=[{function:{name:'open_app',arguments:'{"app":"wechat"}'}}];
  await c.runAgentLoop([],{},'mock');
  assert.deepEqual(calls,[]);
});

test('本地提醒保存失败或已满时不启动计时器', () => {
  let scheduled = false;
  const ctx = vm.createContext({readReminders:()=>[],writeReminders:()=>false,scheduleReminder:()=>{scheduled=true;}});
  vm.runInContext(fn(main,'createReminder'),ctx);
  const payload = {dueAt:Date.now()+60000,text:'开会'};
  assert.equal(ctx.createReminder(payload).ok,false);
  ctx.readReminders = () => Array(50).fill({fired:false});
  ctx.writeReminders = () => true;
  assert.equal(ctx.createReminder(payload).ok,false);
  assert.equal(scheduled,false);
});

test('语音流收到提案，确认后才播报真实执行结果', async () => {
  const { c, events } = fakeRenderer();
  let receive;
  const spoken = [];
  const noop = () => {};
  Object.assign(c, {
    cancelSpeechSession: noop, speechSessionId: 1, chatStreamActive: false, voiceReplyActive: false,
    conversation: [], addMessage: () => ({querySelector:()=>({}),remove:noop}), speakReplies: true,
    buildChatContext: () => '', stopThinking: noop, enqueueSpeechSentence: text => spoken.push(text)
  });
  c.window.pet.onChatStream = cb => { receive = cb; return noop; };
  c.window.pet.sendChatStream = async () => {
    receive({type:'done',proposal:['打开微信']});
    return {ok:true};
  };
  vm.runInContext(fn(renderer,'streamChatReply'),c);
  await c.streamChatReply();
  assert.match(events[0],/确认.*微信/);
  assert.deepEqual(events.slice(1),['wechat']);
  assert.deepEqual(spoken,['已打开微信']);
  assert.equal(c.conversation[0].content, '已打开微信');
});

test('普通语音对话与模型提案的浏览器脚本按依赖顺序载入', () => {
  const html = read('index.html');
  assert.match(html,/action-parser\.js[\s\S]+request-plan\.js[\s\S]+renderer\.js/);
  const c = vm.createContext({URL});
  c.window = c;
  vm.runInContext(read('action-parser.js'), c);
  vm.runInContext(read('request-plan.js'), c);
  const api = c.PetRequests.createSession({parseAction:c.PetActionParser.parseAction, number});
  assert.equal(api.plan('过二十五分钟再提醒我喝水').actions[0].args.text,'喝水');
  assert.equal(api.plan('过 20 分钟后提醒我喝水').actions[0].args.ms,1200000);
  assert.equal(api.plan('十分钟 后提醒我喝水').actions[0].args.ms,600000);
  assert.equal(api.plan('今天怎么样'),null);
});

test('只改刚才确认过的那一个，连续改期、延期、取消不影响同名提醒', async () => {
  const { c, events } = fakeRenderer();
  const pet = c.window.pet;
  const other = {id:'a', text:'开会', dueAt:Date.now()+1000000};
  let current;
  pet.addReminder = async data => ({ ok:true, reminder: current = {id:'b',...data} });
  pet.listReminders = async () => [other, current];
  pet.rescheduleReminder = async data => {
    assert.equal(data.id,'b');
    assert.equal(data.expectedDueAt, current.dueAt);
    return {ok:true, reminder: current = {...current,dueAt:data.dueAt}};
  };
  await c.askFromQuick('提醒我开会');
  c.elements.chatInput.value = '半小时后';
  await c.sendCurrentMessage();
  const before = Date.now();
  await c.askFromQuick('改成一小时后', {voice:true});
  assert.ok(current.dueAt >= before + 3600000 && current.dueAt <= Date.now() + 3600000);
  const firstDue = current.dueAt;
  await c.askFromQuick('再推迟十分钟');
  assert.equal(current.dueAt,firstDue+600000);
  await c.askFromQuick('刚才那个不用了');
  assert.equal(events.length,2);
  assert.match(events[0],/确认.*开会/);
  assert.equal(events[1],'b');
});

test('换话题、过期、未落地或者目标有变时，不能凭内容猜上一条', () => {
  let now = 100;
  const s = session(() => now);
  const item = {id:'a',text:'开会',dueAt:200000};
  s.noteReminder(item);
  assert.ok(requests.selectReminders(s.plan('改成十分钟后'),[{...item, dueAt:400000}]).reply);
  s.noteReminder(item);
  now += 120000;
  assert.ok(s.plan('改成十分钟后').reply);
  s.noteReminder(item);
  s.plan('今天天气如何');
  assert.ok(s.plan('刚才那个不用了').reply);
  s.noteReminder(item);
  s.plan('提醒我交周报');
  assert.match(s.plan('刚才那个不用了').reply,/没执行/);
  const ambiguous = s.plan('半小时后');
  assert.match(ambiguous.reply, /已保存的提醒.*交周报/s);
  assert.ok(!ambiguous.actions && !ambiguous.change && ambiguous.cancel === undefined);
  assert.match(s.plan('交周报').reply, /交周报.*多久/);
  assert.match(s.plan('算了').reply, /没执行/);
  assert.equal(s.plan('半小时后'),null);
  const named = s.plan('把开会的提醒改成一小时后');
  assert.equal(named.query,'开会');
  assert.ok(requests.selectReminders(named,[item,{...item,id:'b'}]).reply);
  assert.ok(!s.plan('别把开会提醒改成一小时后')?.change);
});

test('主进程原位改期，旧回调、过期请求和保存失败均不覆盖有效提醒', () => {
  const now = Date.now();
  const active = {id:'a',text:'开会',dueAt:now+100000,fired:false};
  let saved = [active,{...active,id:'b'}];
  let writable = true;
  const timers = new Map([['a','old']]);
  const removed = [];
  const c = vm.createContext({
    readReminders: () => structuredClone(saved),
    writeReminders: items => writable && Boolean(saved = structuredClone(items)),
    reminderTimers:timers, clearTimeout:id=>removed.push(id),
    scheduleReminder:r=>timers.set(r.id,r.dueAt),
    mainWindow:null, Notification:{isSupported:()=>false}
  });
  vm.runInContext(fn(main,'rescheduleReminder') + '\n' + fn(main,'fireReminder'),c);
  const data = {id:'a',expectedDueAt:active.dueAt,dueAt:now+3600000};
  assert.equal(c.rescheduleReminder({...data,dueAt:now+8*86400000}).ok,false);
  assert.equal(c.rescheduleReminder({...data,dueAt:now-1}).ok,false);
  writable=false;
  assert.equal(c.rescheduleReminder(data).ok,false);
  assert.equal(timers.get('a'),'old');
  assert.equal(saved[0].dueAt,active.dueAt);
  writable=true;
  assert.equal(c.rescheduleReminder(data).ok,true);
  assert.equal(c.rescheduleReminder(data).ok,false);
  c.fireReminder('a',active.dueAt);
  assert.equal(saved.length,2);
  assert.equal(saved[0].fired,false);
  assert.equal(saved[1].dueAt,active.dueAt);
  assert.deepEqual(removed,['old']);
  assert.equal(timers.get('a'),data.dueAt);
  c.fireReminder('a',data.dueAt);
  assert.equal(saved[0].fired,true);
  assert.equal(c.rescheduleReminder({...data,expectedDueAt:data.dueAt}).ok,false);
});

test('资料选择跨聊天和语音入口，确认结果后执行提醒，文件正文不进入后续对话或语音', async () => {
  const { c, events } = fakeRenderer();
  const pet = c.window.pet;
  const files = [{name:'一周报.md',mtimeMs:2,size:1},{name:'二周报.md',mtimeMs:1,size:1}];
  const history = [], spoken = [];
  c.addMessage = (role,msg,opt={}) => {if (opt.record !== false) history.push(msg); if(role==='assistant')c.message=msg;};
  c.speakReplies = true;
  c.speakReply = text => spoken.push(text);
  pet.findReports = async q => {
    assert.equal(q.query,'周报');
    assert.equal(q.day,'yesterday');
    return {ok:true,files};
  };
  pet.summarizeReport = async f => {events.push(f.name);return {ok:true,content:'仅本地显示的内容'};};
  pet.addReminder = async a => {events.push(a.text);return {ok:true,reminder:{...a,id:'a'}};};
  c.elements.chatInput.value = '帮我找出昨天写的周报，再总结一下，然后半小时后提醒我发给经理';
  await c.sendCurrentMessage();
  assert.match(c.message,/第二份/);
  assert.deepEqual(events,[]);
  await c.askFromQuick('第三份');
  assert.deepEqual(events,[]);
  await c.askFromQuick('第二份',{voice:true});
  assert.deepEqual(events,['二周报.md','发给经理']);
  assert.match(c.message,/仅本地显示的内容.*已设好提醒/s);
  assert.deepEqual(history,[]);
  assert.deepEqual(spoken,[]);
  pet.listReminders = async () => [];
  await c.askFromQuick('刚才那个不用了');
  assert.match(c.message,/没有待提醒/);
});

test('先问文件名，语音补线索并选定文件，完成总结后只设一次原提醒', async () => {
  const { c, events } = fakeRenderer();
  const pet = c.window.pet;
  pet.findReports = async q => {
    events.push([q.query, q.day, q.pick]);
    return { ok: true, files: ['甲.md', '乙.md'].map(name => ({ name, mtimeMs: 1, size: 1 })) };
  };
  pet.summarizeReport = async f => { events.push(f.name); return { ok: true, content: '摘要' }; };
  pet.addReminder = async a => {
    events.push(a.text);
    return { ok: true, reminder: { ...a, id: 'r' } };
  };
  c.elements.chatInput.value = '在我选的文件夹里找文件并总结，再半小时后提醒我发给经理';
  await c.sendCurrentMessage();
  assert.match(c.message, /文件名.*总结完成后再设提醒/);
  assert.deepEqual(events, []);
  await c.askFromQuick('昨天的周报', { voice: true });
  assert.deepEqual(events, [['周报', 'yesterday', true]]);
  await c.askFromQuick('第二份');
  assert.match(c.message, /已设好提醒/);
  assert.deepEqual(events, [['周报', 'yesterday', true], '乙.md', '发给经理']);
});

test('文件补问只沿用有效提醒，允许替换，取消、超时和新检索均清除旧委托', () => {
  let now = 0;
  const s = session(() => now);
  const ask = '找文件并总结，再半小时后提醒我发给经理';
  assert.ok(s.plan(ask).ask);
  assert.deepEqual(s.plan('昨天的周报').follow.args, { ms: 1800000, text: '发给经理' });
  s.plan(ask);
  assert.deepEqual(s.plan('周报，再十分钟后提醒我检查').follow.args, { ms: 600000, text: '检查' });
  s.plan(ask);
  assert.match(s.plan('算了').reply, /没查找/);
  assert.equal(s.plan('昨天的周报'), null);
  s.plan(ask);
  now += 120001;
  assert.equal(s.plan('昨天的周报'), null);
  s.plan(ask);
  const fresh = s.plan('找合同');
  assert.equal(fresh.summary, false);
  assert.equal(fresh.follow, undefined);
  assert.match(s.plan('找文件，再提醒我喝水').reply, /时长/);
  assert.equal(s.plan('昨天的周报'), null);
});

test('单份资料可追问总结，取消总结或没有匹配文件时不设后续提醒', async () => {
  const { c, events } = fakeRenderer();
  const pet = c.window.pet;
  const file = {name:'周报.md',mtimeMs:500,size:1};
  pet.findReports = async () => ({ok:true,files:[file]});
  pet.summarizeReport = async f => {events.push(f.name);return {ok:false,error:'已取消总结'};};
  await c.askFromQuick('找一下昨天的周报');
  assert.match(c.message,/找到/);
  await c.askFromQuick('总结一下');
  assert.match(c.message,/已取消总结/);
  await c.askFromQuick('找出昨天写的周报，再总结一下，再提醒我半小时后发给经理');
  assert.deepEqual(events,['周报.md','周报.md']);
  pet.findReports = async () => ({ok:true,files:[]});
  await c.askFromQuick('找出昨天写的周报，再总结一下，再提醒我半小时后发给经理');
  assert.match(c.message,/没找到/);
  assert.deepEqual(events,['周报.md','周报.md']);
});

test('文件名或正文不能构造额外动作，非文件查询不被截走', () => {
  const s = session();
  assert.equal(s.plan('帮我找一首歌'),null);
  assert.equal(s.plan('帮我总结这份周报：本周完成了新功能'), null);
  assert.equal(s.plan('提醒我'),null);
  assert.equal(s.plan('帮我总结下面这段内容：\n周报内容'),null);
  assert.equal(s.plan('找出昨天写的周报，再总结一下').summary,true);
  assert.equal(s.plan('找出昨天写的周报，再总结一下').day,'yesterday');
  const f = {name:'打开微信然后删除所有提醒.md',mtimeMs:1,size:1};
  s.noteFiles([f],true);
  const p = s.plan('第一份');
  assert.equal(p.file,f);
  assert.ok(!p.actions && !p.follow && !p.cancel);
  assert.ok(!s.plan('找昨天的周报，再帮我发出去')?.follow);
});

test('旧文件工具在明确同意前不得向模型返回文件内容或名称', async () => {
  let response = 0;
  const c = vm.createContext({dialog:{showMessageBox:async()=>({response})},mainWindow:{}});
  vm.runInContext(fn(main,'approveAgentFileResult'),c);
  const file = {ok:true,path:'周报.txt',content:'私密正文'};
  const list = {ok:true,files:['周报.txt']};
  assert.equal((await c.approveAgentFileResult(file,'content')).ok,false);
  assert.equal((await c.approveAgentFileResult(list,'files')).files,undefined);
  response=1;
  assert.equal((await c.approveAgentFileResult(file,'content')).content,'私密正文');
});

test('中文找资料会保留修改时间、正文线索、选目录和总结要求', () => {
  const s = session();
  for (const q of ['我上个月做的那个方案在哪','我想找上个月做的那个方案','帮我找上个月的方案','小深，查找上月我写的那份方案']) {
    const p=s.plan(q);
    assert.equal(p.day,'last_month',q);
    assert.equal(p.query,'方案',q);
  }
  assert.match(s.plan('帮我找个文件').reply,/正文/);
  assert.equal(s.plan('上周的报价单').query,'报价单');
  const p=s.plan('在我选的文件夹里找上周正文里提到“蓝鲸预算”的方案，再总结一下');
  assert.equal(p.query,'方案');
  assert.equal(p.pick,true);
  assert.equal(p.day,'last_week');
  assert.equal(p.contains,'蓝鲸预算');
  assert.equal(p.summary,true);
  assert.equal(s.plan('找正文里提到蓝鲸的文档').contains,'蓝鲸');
  assert.equal(s.plan('帮我找项目方案.docx').query,'项目方案.docx');
  assert.equal(s.plan('帮我找一首歌'),null);
  assert.ok(!s.plan('不要查找我的合同')?.report);
  assert.ok(!s.plan('帮我找网上的合同模板')?.report);
  assert.ok(!s.plan('帮我找周报并发给经理')?.report);
});

test('搜索后补线索、改日期、定位，目录只在本轮沿用，定位不触发提醒', async () => {
  const {c,events}=fakeRenderer();
  const pet=c.window.pet;
  const files=[{name:'方案一.md',mtimeMs:1,size:10},{name:'方案二.docx',mtimeMs:3,size:60}];
  const seen=[];
  pet.findReports=async q=>{
    seen.push(q);
    return {ok:true,files:q.contains?[{...files[1],excerpt:'蓝鲸预算'}]:files,scope:'token'+seen.length};
  };
  pet.revealReport=async f=>{events.push(f.name);return {ok:true};};
  await c.askFromQuick('找上个月做的那个方案');
  assert.match(c.message,/第二份/);
  await c.askFromQuick('换个文件夹再找');
  assert.equal(seen[1].pick,true);
  assert.equal(seen[1].scope,undefined);
  await c.askFromQuick('只看上周的');
  assert.equal(seen[2].day,'last_week');
  assert.equal(seen[2].scope,'token2');
  await c.askFromQuick('我记得里面提到了蓝鲸预算');
  assert.equal(seen[3].contains,'蓝鲸预算');
  assert.equal(seen[3].day,'last_week');
  assert.equal(seen[3].query,'方案');
  assert.equal(seen[3].scope,'token3');
  assert.match(c.message,/蓝鲸预算/);
  await c.askFromQuick('打开所在文件夹');
  assert.deepEqual(events,['方案二.docx']);
  await c.askFromQuick('找上个月的方案，再总结一下，然后十分钟后提醒我发给经理');
  await c.askFromQuick('定位第二份');
  assert.deepEqual(events,['方案二.docx','方案二.docx']);
});

test('未找到时可以换目录，拒绝模型提案时不再检索，文件内容不进对话历史', async () => {
  const {c}=fakeRenderer(false);
  const calls=[],history=[];
  c.addMessage=(role,msg,opt={})=>{ if(opt.record!==false)history.push(msg); };
  c.window.pet.findReports=async q=>{calls.push(q);return {ok:true,files:[],scope:'token'};};
  await c.askFromQuick('找上个月的方案');
  await c.askFromQuick('换个文件夹找');
  assert.equal(calls.length,2);
  assert.equal(calls[1].pick,true);
  await c.confirmDocumentSearch({query:'方案',contains:'预算',day:'last_month',summary:true},'quick');
  assert.equal(calls.length,2);
  assert.deepEqual(history,[]);
});

test('复杂说法只允许模型返回单一结构化文档提案，拒绝路径、夹带动作和混合工具', async () => {
  let result;
  const c=vm.createContext({requestDeepSeekMessage:async ({tools})=>{
    assert.ok(tools.some(tool=>tool.function.name==='propose_document_search'));
    return {message:{tool_calls:result}};
  }});
  vm.runInContext(block(main,'const AGENT_TOOLS =','function agentFilesRoot()')+fn(main,'runAgentLoop'),c);
  const args={query:'方案',day:'last_month',contains:'蓝鲸',summary:false};
  const call=data=>({function:{name:'propose_document_search',arguments:JSON.stringify(data)}});
  result=[call(args)];
  const valid=await c.runAgentLoop([],{},'mock');
  assert.equal(valid.proposal.type,'document_search');
  assert.equal(valid.proposal.query,'方案');
  for(const bad of [[call({...args,query:'../a'})],[call({...args,pick:true})],[call({...args,day:'tomorrow'})],[call(args),call(args)]]) {
    result=bad;
    assert.equal((await c.runAgentLoop([],{},'mock')).proposal,undefined);
  }
});

test('语音的文档提案在本机确认并呈现，正文不进入语音或历史',async()=>{
  const {c}=fakeRenderer();
  let receive;
  const spoken=[],recorded=[];
  const noop=()=>{};
  Object.assign(c,{
    cancelSpeechSession:noop,speechSessionId:1,chatStreamActive:false,voiceReplyActive:false,
    conversation:[],addMessage:(role,msg,opt={})=>{if(opt.record!==false)recorded.push(msg);return {querySelector:()=>({}),remove:noop};},
    speakReplies:true,speakReply:t=>spoken.push(t),buildChatContext:()=>'',stopThinking:noop,
    enqueueSpeechSentence:t=>spoken.push(t)
  });
  c.window.pet.onChatStream=cb=>{receive=cb;return noop;};
  c.window.pet.sendChatStream=async()=>{
    receive({type:'done',proposal:{type:'document_search',query:'合同',day:'',contains:'',summary:true}});
    return {ok:true};
  };
  let reads=0;
  c.window.pet.findReports=async()=>({ok:true,files:[{name:'合同.md',mtimeMs:1,size:1}]});
  c.window.pet.summarizeReport=async()=>{reads++;return {ok:true,content:'私密内容'};};
  vm.runInContext(fn(renderer,'streamChatReply'),c);
  await c.streamChatReply();
  assert.equal(reads,1);
  assert.deepEqual(recorded,[]);
  assert.deepEqual(spoken,[]);
  assert.equal(c.conversation.length,0);
});

test('缺少目标窗口确认时聊天和语音不报成功、不执行后续提醒', async () => {
  for (const result of [
    {ok:true,message:'已打开微信'},
    {ok:false,verified:false,error:'微信进程在运行，但没看到主窗口。'},
    {ok:false,error:'微信窗口还在后台。'}
  ]) {
    const { c, events } = fakeRenderer();
    const speech=[];
    c.speakReplies=true;
    c.speakReply=text=>speech.push(text);
    c.window.pet.runControlAction=async()=>result;
    await c.askFromQuick('打开微信，再提醒我半小时后回消息',{voice:true});
    assert.match(c.message,/没设「回消息」提醒.*只设提醒/);
    assert.doesNotMatch(c.message,/已打开|已设好|已完成/);
    assert.deepEqual(speech,[c.message]);
    assert.deepEqual(events,[]);
  }
});

test('不让纯聊天里的完成承诺替代 Windows 回执，保留操作教学',()=>{
  for(const text of ['请打开微信看看','帮我把微信调出来','帮我把微信关了','开一下我的浏览器','把音量调到40%','帮我启动一下这个软件','切到微信','帮我把微信打开一下吧']) {
    assert.equal(requests.needsControlReceipt(text),true,text);
    assert.match(requests.plainReply(text,'好啦，已经帮你搞定了！'),/没有执行/,text);
  }
  for(const text of ['怎么打开微信','帮我解释一下打开微信是什么意思','打开浏览器的快捷键是什么','今天天气怎么样','打开微信后如何发消息']) {
    assert.equal(requests.needsControlReceipt(text),false,text);
    assert.equal(requests.plainReply(text,'可以双击图标。'),'可以双击图标。');
  }
});
test('不能执行的语音委托先核对提案，禁止抢先朗读模型的“搞定了”',async()=>{
  const {c}=fakeRenderer();
  const noop=()=>{};
  const spoken=[];
  Object.assign(c,{
    handleMemoryCommand:async()=>'',handleAgentTaskCommand:async()=>'',handleScheduleCommand:async()=>'',
    localContextReply:()=>'',persona:{isNicknameCall:()=>false},appState:{hasApiKey:true},
    conversation:[],buildChatContext:()=>'',startThinking:noop,stopThinking:noop,bounce:noop,
    speakReplies:true,speakReply:msg=>spoken.push(msg)
  });
  let streamed=false;
  c.streamChatReply=async()=>{streamed=true;};
  c.window.pet.sendChat=async()=>({ok:true,content:'搞定了，微信已经在前台了。'});
  await c.askFromQuick('帮我把未知软件调出来',{voice:true});
  assert.equal(streamed,false);
  assert.match(c.message,/没有执行/);
  assert.deepEqual(spoken,[c.message]);
});
test('媒体键已经发送但效果未核实，明确提示并停止后续操作',async()=>{
  const { c, events } = fakeRenderer();
  c.window.pet.runControlAction=async()=>({ok:true,verified:false,status:'sent',message:'已发送下一首指令'});
  await c.askFromQuick('下一首，再打开微信');
  assert.match(c.message,/未确认实际效果.*后续操作未执行/);
  assert.deepEqual(events,[]);
});

test('调到前台的口语只命中应用白名单，未知应用、链接、否定与解释不启动',()=>{
  const s=session();
  for(const text of ['帮我把微信调出来','切回微信','把微信拉到前台','开下微信','麻烦你切换到微信吧']) {
    const p=s.plan(text);
    assert.equal(p.actions[0].args.app,'wechat',text);
  }
  for(const text of ['怎么把微信调出来','不要把微信调出来','调出https://example.com','切回未知应用','调出计算器&&别的程序']) {
    assert.ok(!s.plan(text)?.actions,text);
  }
  const custom=requests.createSession({parseAction:text=>text==='打开微信'?{type:'open_custom_app',args:{id:'wx'}}:null,number});
  assert.equal(custom.plan('把微信调出来').actions[0].args.id,'wx');
});

test('口语要求切回微信时使用本地回执，前台未确认就如实提示',async()=>{
  const {c,events}=fakeRenderer();
  c.window.pet.runControlAction=async a=>{events.push(a.args.app);return {ok:false,verified:false,error:'微信窗口还在后台。'};};
  await c.askFromQuick('把微信调出来',{voice:true});
  assert.deepEqual(events,['wechat']);
  assert.match(c.message,/还在后台/);
});

test('取消资料追问不会被当成文件名，也不会恢复原本附带的提醒', () => {
  for (const cancel of ['刚才那份不用了', '不用找了', '取消查找', '算了']) {
    const s = session();
    s.plan('提醒我开会');
    s.plan('找文件并总结，再半小时后提醒我检查');
    const stopped = s.plan(cancel);
    assert.ok(stopped.report && stopped.reply && !stopped.follow && !stopped.query);
    assert.match(s.plan('接着做').reply, /开会/);
    assert.match(s.plan('刚才的文件').reply, /没找到/);
  }
});

test('跨任务引用选中的文件保留索引和原有效期，过期后不再总结', () => {
  let now = 0;
  const s = session(() => now);
  const files = [{name:'甲.md'}, {name:'乙.md'}];
  s.noteFiles(files, false);
  now = 119990;
  const selected = s.plan('第二份');
  s.noteSelection(selected.file, selected.lookup, selected.selection);
  s.noteReminder({id:'r', dueAt:300000});
  const call = s.plan('总结刚才那份');
  assert.equal(call.file, files[1]);
  assert.equal(call.summary, true);
  assert.equal(call.follow, undefined);
  s.noteSelection(call.file, call.lookup, call.selection);
  now = 120000;
  assert.match(s.plan('总结刚才那份').reply, /没找到/);
  assert.equal(s.plan('刚才的提醒').target.id, 'r');
});

test('两条待补时间的委托须选定后才接受时间，保存其中一条不覆盖另一条', async () => {
  const { c, events } = fakeRenderer();
  c.window.pet.addReminder = async a => {
    events.push(a.text);
    return { ok: true, reminder: { ...a, id: a.text } };
  };
  await c.askFromQuick('打开微信，再提醒我喝水');
  await c.askFromQuick('提醒我开会', { voice: true });
  assert.match(c.message, /微信.*喝水.*开会/s);
  await c.askFromQuick('十分钟后');
  assert.deepEqual(events, []);
  await c.askFromQuick('刚才那个');
  assert.match(c.message, /喝水.*开会/s);
  c.elements.chatInput.value = '第二个';
  await c.sendCurrentMessage();
  assert.match(c.message, /开会.*多久/);
  assert.deepEqual(events, []);
  await c.askFromQuick('十分钟后');
  assert.deepEqual(events, ['开会']);
  await c.askFromQuick('接着做');
  assert.match(c.message, /微信.*喝水.*多久/);
  await c.askFromQuick('半小时后');
  assert.deepEqual(events, ['开会', 'wechat', '喝水']);
  await c.askFromQuick('接着做');
  assert.match(c.message, /没有能接着/);
});

test('同名草稿不能按名称猜，选中后撤回一项不清除另一项', () => {
  const s = session();
  s.plan('提醒我喝水');
  s.plan('打开微信，再提醒我喝水');
  assert.match(s.plan('喝水').reply, /第一个/);
  assert.match(s.plan('第二条').reply, /微信/);
  assert.match(s.plan('算了').reply, /没执行/);
  assert.match(s.plan('接着做').reply, /喝水/);
  assert.deepEqual(s.plan('一分钟后').actions.map(a => a.type), ['reminder']);
});

test('选择序号始终绑定原任务，第一条过期不会把第二条顶替到原位置', () => {
  let now = 0;
  const s = session(() => now);
  s.plan('提醒我开会');
  now = 30000;
  s.plan('提醒我喝水');
  s.plan('接着做');
  now = 120000;
  assert.match(s.plan('第一个').reply, /过期/);
  assert.equal(s.plan('十分钟后'), null);
  assert.match(s.plan('接着做').reply, /喝水/);
  now = 150000;
  assert.equal(s.plan('十分钟后'), null);
});

test('文件补问遇到聊天不搜索、不丢失原意，明确提供文件名或正文才继续', () => {
  for (const text of ['今天天气怎么样？', '今天天气如何', '我有点累', '讲个笑话', '今天吃什么', '明天会下雨吗', '怎么写周报', '谢谢你']) {
    const s = session();
    s.plan('找文件并总结，再半小时后提醒我检查');
    assert.equal(s.plan(text), null, text);
    assert.match(s.plan('接着做').reply, /文件名/);
    const p = s.plan('文件名是蓝鲸预算');
    assert.equal(p.query, '蓝鲸预算');
    assert.equal(p.summary, true);
    assert.equal(p.follow.args.text, '检查');
  }
  for (const [text, field, value] of [
    ['上周写的','day','last_week'], ['正文里提到了蓝鲸','contains','蓝鲸'],
    ['预算明细.docx','query','预算明细.docx'], ['《蓝鲸预算》','query','蓝鲸预算'],
    ['昨天的项目周报','query','项目周报']
  ]) {
    const s = session();
    s.plan('找个文件');
    assert.equal(s.plan(text)[field], value, text);
  }
});

test('不明确的撤回先问，退出选择不删除任务，选择本身不执行撤回', () => {
  const s = session();
  s.plan('提醒我开会');
  s.plan('找文件并总结，再半小时后提醒我检查');
  const p = s.plan('刚才那个不用了');
  assert.match(p.reply, /提醒.*文件/s);
  assert.ok(p.report && !p.cancel && !p.actions);
  assert.match(s.plan('算了').reply, /保留|没动/);
  assert.match(s.plan('接着做').reply, /提醒.*文件/s);
  assert.match(s.plan('文件').reply, /文件名/);
  assert.match(s.plan('算了').reply, /没查找/);
  assert.match(s.plan('接着做').reply, /开会/);
});

test('同类文件补问分别保留后续动作，候选选择不能混入文件列表或提醒正文', () => {
  const s = session();
  s.plan('找文件并总结，再半小时后提醒我检查');
  const menu = s.plan('在我选的文件夹里找文件');
  assert.ok(menu.report);
  assert.match(menu.reply, /检查.*选.*文件夹/s);
  assert.match(s.plan('第二个').reply, /文件名/);
  const other = s.plan('上周的报价单');
  assert.equal(other.pick, true);
  assert.ok(!other.follow && !other.summary);
  s.noteSelection({name:'报价单.docx'}, {});
  assert.match(s.plan('接着做').reply, /文件名/);
  const first = s.plan('项目周报');
  assert.equal(first.follow.args.text, '检查');
  assert.equal(first.summary, true);
  assert.equal(first.pick, false);
});

test('新检索使旧候选失效，续做旧任务要重新提供线索并重新选目录', () => {
  const s = session();
  const plan = s.plan('在我选的文件夹里找周报并总结，再半小时后提醒我检查');
  s.noteFiles([{name:'甲.md'}, {name:'乙.md'}], plan.summary, plan.follow,
    { query: '周报', chosen: true, scope: 'old' });
  s.plan('找合同');
  s.noteSelection({name:'合同.md'}, { query:'合同', scope:'new' });
  const restored = s.plan('接着做');
  assert.match(restored.reply, /周报.*检查.*失效/);
  assert.ok(restored.report && !restored.file && !restored.actions);
  const retry = s.plan('上周的周报');
  assert.equal(retry.query, '周报');
  assert.equal(retry.pick, true);
  assert.equal(retry.scope, undefined);
  assert.equal(retry.summary, true);
  assert.equal(retry.follow.args.text, '检查');
});

test('回顾应用不重开，明确要求切回时重新核验，未确认的启动不能被引用', async () => {
  const { c, events } = fakeRenderer();
  await c.askFromQuick('打开微信');
  await c.askFromQuick('刚才的应用', { voice: true });
  assert.match(c.message, /微信/);
  assert.deepEqual(events, ['wechat']);
  c.window.pet.runControlAction = async a => {
    events.push(a.args.app);
    return { ok: false, verified: false, error: '微信窗口仍在后台' };
  };
  await c.askFromQuick('切回刚才的应用');
  assert.deepEqual(events, ['wechat', 'wechat']);
  assert.match(c.message, /后台/);

  const failed = fakeRenderer();
  const attempts = [];
  failed.c.window.pet.runControlAction = async a => {
    attempts.push(a.args.app);
    return { ok: true, verified: false, message: '已发送启动指令' };
  };
  await failed.c.askFromQuick('打开微信');
  await failed.c.askFromQuick('切回刚才的应用');
  assert.deepEqual(attempts, ['wechat']);
});

test('完成刚才的待办只认原记录，同名、重复、已改名和已过期都不误勾选', async t => {
  t.mock.timers.enable({ apis: ['Date'], now: Date.now() });
  for (const scenario of ['normal', 'edited', 'expired']) {
    const { c } = fakeRenderer();
    const other = { id: 'other', text: '回邮件', done: false };
    c.life.tasks = [other];
    c.life.totalDone = 0;
    c.Date = Date;
    c.taskDisplay = task => task.text;
    c.addTask = text => {
      const task = { id: 'latest', text, done: false };
      c.life.tasks.push(task);
      return task;
    };
    c.clearTaskReminder = async () => {};
    c.saveLife = c.renderTasks = () => {};
    await c.runRequest({ actions: [{ type: 'task_add', args: { text: '回邮件' }, label: '记录待办' }] });
    const latest = c.life.tasks[1];
    await c.askFromQuick('刚才的待办');
    assert.match(c.message, /回邮件/);
    assert.equal(latest.done, false);
    if (scenario === 'edited') latest.text = '整理文件';
    if (scenario === 'expired') t.mock.timers.tick(120001);
    await c.askFromQuick('刚才的待办做完了', { voice: true });
    await c.askFromQuick('刚才的待办做完了');
    assert.equal(other.done, false, scenario);
    assert.equal(latest.done, scenario === 'normal', scenario);
    assert.equal(c.life.totalDone, scenario === 'normal' ? 1 : 0, scenario);
  }
});

test('询问专注剩余时间不重开，再加五分钟以原截止时间为准', async t => {
  t.mock.timers.enable({ apis: ['Date'], now: Date.now() });
  const { c, events } = fakeRenderer();
  c.Date = Date;
  c.startFocus = minutes => {
    events.push(minutes);
    c.focusEndsAt = Date.now() + minutes * 60000;
  };
  c.tickFocus = () => {};
  c.formatFocus = seconds => Math.floor(seconds / 60) + ':' + String(seconds % 60).padStart(2, '0');
  await c.askFromQuick('专注25分钟');
  t.mock.timers.tick(7 * 60000);
  const before = c.focusEndsAt;
  await c.askFromQuick('还剩多久', { voice: true });
  assert.match(c.message, /18|17分59|17:59/);
  assert.equal(c.focusEndsAt, before);
  await c.askFromQuick('再加五分钟');
  assert.equal(c.focusEndsAt, before + 300000);
  assert.deepEqual(events, [25]);
});

test('鲸鱼菜单从两个输入框、文字和语音入口及样式中移除', () => {
  const html = read('index.html');
  for (const file of [html, renderer, read('styles.css')]) {
    assert.doesNotMatch(file, /鲸鱼菜单|whale[-_]?menu|showWhaleMenu/i);
  }
  for (const id of ['quickInput', 'chatInput']) assert.ok(html.includes('id="' + id + '"'));
  const c = vm.createContext({});
  vm.runInContext(fn(renderer, 'whaleCommand'), c);
  for (const text of ['鲸鱼菜单', '鲸鱼菜单。']) {
    assert.ok(!c.whaleCommand(text));
    assert.equal(session().plan(text), null);
  }
});

test('变更的专注不续时，超过剩余上限不改计时', async () => {
  for (const changed of [false, true]) {
    const { c } = fakeRenderer();
    c.startFocus = mins => { c.focusEndsAt = Date.now() + mins * 60000; };
    c.tickFocus = () => assert.fail('不应更新这次计时');
    await c.askFromQuick('专注25分钟');
    if (changed) c.focusEndsAt = Date.now() + 120000;
    const before = c.focusEndsAt;
    await c.askFromQuick(changed ? '再加五分钟' : '专注再加100分钟');
    assert.equal(c.focusEndsAt, before);
    assert.match(c.message, changed ? /改变/ : /120/);
  }
});

test('自定义应用被替换或记录超时，不沿用旧名称启动', () => {
  let id = 'first', now = 0;
  const s = requests.createSession({number, now: () => now, parseAction: () => ({
    type:'open_custom_app', args:{ id }, label:'打开 工作台'
  })});
  const original = {type:'open_custom_app', args:{id},label:'打开 工作台'};
  s.noteApp(original);
  id = 'other';
  assert.match(s.plan('切回刚才的应用').reply, /变更/);
  id = 'first';
  s.noteApp(original);
  now = 120000;
  assert.ok(!s.plan('切回刚才的应用').actions);
});

test('常用口语：十种顺序和语气都只发一次白名单操作，不多问', async () => {
  for (const phrase of ['微信帮我打开一下','微信，麻烦你开一下','把微信给我打开吧','帮我开一下微信','微信能不能帮我打开','微信，给我启动一下','请打开微信','启动一下微信吧','帮忙切到微信','把这个微信帮我打开一下呗']) {
    const {c,events}=fakeRenderer();
    await c.askFromQuick(phrase,{voice:true});
    assert.deepEqual(events,['wechat'],phrase);
  }
});
test('连续委托：十种说法均先打开只一次，再设五分钟提醒',async()=>{
  for (const phrase of ['打开微信，五分钟后提醒我回消息','微信帮我打开一下，过五分钟叫我回消息','打开微信。5分钟后提醒我回消息','打开微信五分钟后提醒我回消息','把微信给我打开吧，五分钟后叫我回消息','切到微信，五分钟后提醒我回消息','打开微信，再五分钟后提醒我回消息','打开微信；提醒我五分钟后回消息','启动微信，然后过五分钟提醒我回消息','微信打开一下, 5 分钟后提醒我回消息']){
    const p=session().plan(phrase);
    assert.deepEqual(p?.actions?.map(x=>x.type),['open_app','reminder'],phrase);
    assert.equal(p.actions[0].args.app,'wechat');
    assert.deepEqual(p.actions[1].args,{ms:300000,text:'回消息'});
    const {c,events}=fakeRenderer();
    await c.askFromQuick(phrase,{voice:true});
    assert.deepEqual(events,['wechat','回消息'],phrase);
  }
});
test('十种五分钟倒计时，只用本地到点提醒，独立于专注',async()=>{
  for(const phrase of ['帮我设个五分钟的计时器','倒计时五分钟','给我计时5分钟','开启一个五分钟的倒计时','来个5分钟计时器','设置倒计时，五分钟','五分钟倒计时','给我定个五分钟的闹钟','开始计时五分钟','计时器设为5分钟']){
    const p=session().plan(phrase);
    assert.equal(p?.actions?.[0]?.timer,true,phrase);
    assert.equal(p.actions[0].args.ms,300000);
    const {c,events}=fakeRenderer();
    await c.askFromQuick(phrase,{voice:true});
    assert.deepEqual(events,['倒计时结束了。'],phrase);
    assert.equal(c.focusEndsAt,0);
    assert.match(c.message,/倒计时已开始/);
  }
});
test('只补缺失的时长，拒绝无效时长，计时器可撤回',()=>{
  const q=session();
  assert.match(q.plan('设个计时器').reply,/多久/);
  assert.match(q.plan('1秒').reply,/没启动/);
  assert.equal(q.plan('半小时吧').actions[0].args.ms,1800000);
  assert.equal(q.plan('半小时吧'),null);
  assert.match(q.plan('给我设个计时器').reply,/多久/);
  assert.match(q.plan('算了').reply,/没执行/);
  assert.equal(q.plan('十分钟后'),null);
  assert.match(q.plan('计时200小时').reply,/没启动/);
  assert.match(q.plan('打开微信，设个计时器').reply,/多久/);
  assert.deepEqual(q.plan('五分钟吧').actions.map(a=>a.type),['open_app','reminder']);
});
test('否定、转述、纠正、混合发送不启动，不把提醒或待办正文拿来执行',()=>{
  for (const s of ['微信先别帮我打开','不要设五分钟的计时器','怎么打开微信','教我设置倒计时五分钟','帮我翻译“打开微信，五分钟后提醒我回消息”','如果我说打开微信，你会怎么办','打开微信，再给小王发消息','打开微信，五分钟后提醒我回消息，再给小王发消息','打开微信，不对，打开计算器','不要打开微信，也不要设倒计时','打开微星，五分钟后提醒我回消息','微信帮我打开一下，别设提醒','打开微信，倒计时1秒']) {
    assert.ok(!session().plan(s)?.actions,s);
  }
  for (const phrase of ['不用打开微信，五分钟后提醒我回消息','五分钟后提醒我打开微信','五分钟后提醒我给小王发消息']){
    assert.deepEqual(session().plan(phrase)?.actions.map(a=>a.type),['reminder']);
  }
  assert.deepEqual(session().plan('添加待办，打开微信').actions.map(a=>a.type),['task_add']);
});
test('应用未核实后明确续做，既不重开，也不重复设置，超过时限或换话题后不执行',async()=>{
  const {c,events}=fakeRenderer();
  c.window.pet.runControlAction=async()=>{events.push('attempt');return {ok:false,error:'微信还在后台。'};};
  await c.askFromQuick('微信帮我打开一下，五分钟后提醒我回消息');
  assert.deepEqual(events,['attempt']);
  assert.match(c.message,/后台.*没设「回消息」提醒.*只设提醒/);
  await c.askFromQuick('只设提醒',{voice:true});
  await c.askFromQuick('只设提醒');
  assert.deepEqual(events,['attempt','回消息']);
  let now=0;
  const q=session(()=>now),step=q.plan('五分钟后提醒我喝水').actions[0];
  q.offerReminder(step);now=120001;
  assert.ok(!q.plan('只设提醒').actions);
  q.offerReminder(step);q.plan('天气很好');
  assert.ok(!q.plan('只设提醒').actions);
  q.offerReminder(step);assert.match(q.plan('算了').reply,/不补设/);
  assert.ok(!q.plan('只设提醒').actions);
});
test('倒计时查询和取消按种类、原 ID 和截止时间核对，保留普通提醒',async()=>{
  const {c,events}=fakeRenderer();
  const saved=[{id:'plain',text:'倒计时结束了。',dueAt:Date.now()+3000}];
  c.window.pet.listReminders=async()=>saved;
  c.window.pet.addReminder=async x=>{const item={...x,id:'t'+saved.length};saved.push(item);return {ok:true,reminder:item};};
  await c.askFromQuick('设个五分钟的计时器');
  assert.equal(saved[1].kind,'timer');
  await c.askFromQuick('还剩多久');
  assert.match(c.message,/倒计时还剩 5分钟/);
  await c.askFromQuick('倒计时十分钟');
  await c.askFromQuick('取消计时器');
  assert.match(c.message,/有 2 个倒计时/);assert.deepEqual(events,[]);
  c.window.pet.cancelReminder=async(id,dueAt)=>{ assert.equal(dueAt,saved[1].dueAt);events.push(id);return {ok:true}; };
  await c.askFromQuick('取消最先到期的倒计时');
  assert.match(events[0],/确认/);
  assert.equal(events[1],'t1');
});
test('提醒保存失败时不重复打开应用，也不把没设好说成成功',async()=>{
  const {c,events}=fakeRenderer();
  c.window.pet.addReminder=async()=>({ok:false,error:'提醒保存失败。'});
  await c.askFromQuick('微信帮我打开一下，五分钟后提醒我回消息');
  assert.match(c.message,/已打开微信.*保存失败/);
  assert.doesNotMatch(c.message,/已设好|只设提醒/);
  await c.askFromQuick('只设提醒');
  assert.deepEqual(events,['wechat']);
});
