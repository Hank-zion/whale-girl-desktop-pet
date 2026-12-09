const test = require('node:test');
const assert = require('node:assert/strict');
const {
  SYSTEM_PROMPT,
  GREETINGS,
  CLICK_REPLIES,
  FALLBACK_REPLIES,
  NICKNAME,
  NICKNAME_REPLIES,
  isNicknameCall,
  localReply
} = require('../src/persona');

test('persona has complete offline interaction content', () => {
  assert.ok(SYSTEM_PROMPT.includes('鲸小深'));
  assert.ok(SYSTEM_PROMPT.includes('不要声称自己是 DeepSeek 官方桌宠'));
  assert.ok(GREETINGS.length >= 5);
  assert.ok(CLICK_REPLIES.length >= 10);
  assert.ok(FALLBACK_REPLIES.length >= 8);
  for (const item of [...GREETINGS, ...CLICK_REPLIES, ...FALLBACK_REPLIES]) {
    assert.ok(item.length > 0);
    assert.ok(!/[\u{1F300}-\u{1FAFF}]/u.test(item));
  }
});

test('local replies handle common phrases and fall back safely', () => {
  assert.match(localReply('你好'), /鲸小深/);
  assert.match(localReply('你叫什么名字'), /原创鲸鱼娘/);
  assert.match(localReply('晚安'), /休息/);
  assert.ok(FALLBACK_REPLIES.includes(localReply('随便聊聊')));
});

test('nickname calls are detected and answered', () => {
  assert.equal(NICKNAME, '大肥鱼');
  for (const call of ['大肥鱼', '大肥鱼！', '大肥鱼在吗', '大肥鱼你在吗', '大肥鱼你好', '大肥鱼大肥鱼', '大肥鱼出来']) {
    assert.equal(isNicknameCall(call), true, call);
  }
  for (const notCall of ['大肥鱼今天有什么安排', '大肥鱼帮我写周报', '今天看到一条大肥鱼', '大肥鱼你吃了吗']) {
    assert.equal(isNicknameCall(notCall), false, notCall);
  }
  for (const item of NICKNAME_REPLIES) {
    assert.ok(item.length > 0);
    assert.ok(!/[\u{1F300}-\u{1FAFF}]/u.test(item));
  }
  assert.match(localReply('大肥鱼帮我看看'), /大肥鱼/);
});
