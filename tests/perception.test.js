const test = require('node:test');
const assert = require('node:assert/strict');
const {
  classifyApp,
  timeBand,
  createPerceptionState,
  updatePerception,
  situationSummary
} = require('../src/perception');

const MIN = 60 * 1000;
// Local-time constructor so timeBand assertions are timezone-safe.
const T0 = new Date(2026, 0, 5, 15, 0, 0).getTime(); // Monday 15:00

test('classifyApp maps known apps and refines browsers by title locally', () => {
  assert.equal(classifyApp('Visual Studio Code'), 'coding');
  assert.equal(classifyApp('Code'), 'coding');
  assert.equal(classifyApp('腾讯会议'), 'meeting');
  assert.equal(classifyApp('Zoom'), 'meeting');
  assert.equal(classifyApp('Obsidian'), 'writing');
  assert.equal(classifyApp('EXCEL'), 'office');
  assert.equal(classifyApp('Figma'), 'design');
  assert.equal(classifyApp('微信'), 'chat');
  assert.equal(classifyApp('Spotify'), 'media');
  assert.equal(classifyApp('Steam'), 'game');
  assert.equal(classifyApp('Google Chrome'), 'browse');
  assert.equal(classifyApp('Google Chrome', '腾讯会议 - 加入会议'), 'meeting');
  assert.equal(classifyApp('Google Chrome', 'GitHub - pull requests'), 'coding');
  assert.equal(classifyApp('SomeRandomApp'), 'other');
  assert.equal(classifyApp(''), 'other');
});

test('timeBand covers the day', () => {
  assert.equal(timeBand(new Date(2026, 0, 5, 3, 0)), '深夜');
  assert.equal(timeBand(new Date(2026, 0, 5, 7, 0)), '清晨');
  assert.equal(timeBand(new Date(2026, 0, 5, 10, 0)), '上午');
  assert.equal(timeBand(new Date(2026, 0, 5, 13, 0)), '中午');
  assert.equal(timeBand(new Date(2026, 0, 5, 16, 0)), '下午');
  assert.equal(timeBand(new Date(2026, 0, 5, 20, 0)), '夜晚');
  assert.equal(timeBand(new Date(2026, 0, 5, 23, 30)), '深夜');
});

test('session duration accumulates within a category and resets on switch', () => {
  const state = createPerceptionState();
  let situation = updatePerception(state, { app: 'Code', idleSeconds: 0, now: T0 });
  assert.equal(situation.category, 'coding');
  assert.equal(situation.sessionMinutes, 0);
  situation = updatePerception(state, { app: 'Windows Terminal', idleSeconds: 0, now: T0 + 40 * MIN });
  assert.equal(situation.category, 'coding');
  assert.equal(situation.sessionMinutes, 40, 'same category keeps the session');
  situation = updatePerception(state, { app: '微信', idleSeconds: 0, now: T0 + 45 * MIN });
  assert.equal(situation.category, 'chat');
  assert.equal(situation.sessionMinutes, 0);
});

test('meeting is quiet; away and return are detected exactly once', () => {
  const state = createPerceptionState();
  let situation = updatePerception(state, { app: '腾讯会议', idleSeconds: 0, now: T0 });
  assert.equal(situation.quiet, true);
  assert.match(situation.summary, /开会/);

  situation = updatePerception(state, { app: '腾讯会议', idleSeconds: 6 * 60, now: T0 + 30 * MIN });
  assert.equal(situation.away, true);
  assert.equal(situation.quiet, false, 'away is not quiet-meeting');
  assert.equal(situation.returned, false);

  situation = updatePerception(state, { app: 'Code', idleSeconds: 0, now: T0 + 55 * MIN });
  assert.equal(situation.away, false);
  assert.equal(situation.returned, true, 'back after a long absence');

  situation = updatePerception(state, { app: 'Code', idleSeconds: 0, now: T0 + 56 * MIN });
  assert.equal(situation.returned, false, 'return fires once');
});

test('summary never contains app names or window titles', () => {
  const state = createPerceptionState();
  const situation = updatePerception(state, {
    app: 'Google Chrome',
    title: 'secret-project-plan - Google Docs',
    idleSeconds: 0,
    now: T0
  });
  assert.ok(!situation.summary.includes('Chrome'));
  assert.ok(!situation.summary.includes('secret'));
  assert.match(situation.summary, /浏览网页/);
  assert.equal(situationSummary(null), '');
});

test('late-night summary asks for a softer tone', () => {
  const state = createPerceptionState();
  const late = new Date(2026, 0, 5, 23, 45).getTime();
  const situation = updatePerception(state, { app: 'Code', idleSeconds: 0, now: late });
  assert.equal(situation.timeBand, '深夜');
  assert.match(situation.summary, /语气放轻/);
});
