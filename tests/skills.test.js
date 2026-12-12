const test = require('node:test');
const assert = require('node:assert/strict');
const {
  extractSessions,
  mineRoutines,
  createSkill,
  normalizeSkills,
  skillDue,
  applyFeedback
} = require('../src/skills');

const MIN = 60 * 1000;

// Build a perception log: on each given day, sit down at `hour` and open
// the apps in order, a few minutes apart.
function logFor(days, hour, apps) {
  const log = [];
  for (const day of days) {
    let at = new Date(2026, 0, day, hour, 5, 0).getTime();
    for (const app of apps) {
      log.push({ at, app, category: 'other' });
      at += 3 * MIN;
    }
    // Later random activity, far from the sitting start.
    log.push({ at: at + 3 * 60 * MIN, app: '微信', category: 'chat' });
  }
  return log.sort((x, y) => x.at - y.at);
}

test('extractSessions groups sittings and keeps opening order', () => {
  const log = logFor([5, 6], 9, ['Google Chrome', 'Code', 'Spotify']);
  const sessions = extractSessions(log);
  assert.equal(sessions.length, 2, 'single-app sittings are dropped');
  assert.deepEqual(sessions[0].apps, ['Google Chrome', 'Code', 'Spotify']);
});

test('mineRoutines finds a repeated morning routine', () => {
  const log = logFor([5, 6, 7, 8, 9], 9, ['Google Chrome', 'Code', 'Spotify']);
  const candidates = mineRoutines(log);
  assert.equal(candidates.length, 1);
  assert.deepEqual(candidates[0].apps, ['Google Chrome', 'Code', 'Spotify']);
  assert.equal(candidates[0].occurrences, 5);
  assert.equal(candidates[0].days, 5);
  assert.ok(Math.abs(candidates[0].typicalHour - 9.08) < 0.2);
});

test('mineRoutines ignores one-offs and clock-scattered sequences', () => {
  const few = logFor([5, 6], 9, ['Google Chrome', 'Code']);
  assert.equal(mineRoutines(few).length, 0, 'too few occurrences');

  const scattered = [
    ...logFor([5, 6], 8, ['Google Chrome', 'Code']),
    ...logFor([7, 8], 21, ['Google Chrome', 'Code'])
  ];
  assert.equal(mineRoutines(scattered).length, 0, 'spread over the clock');
});

test('skillDue only near typical hour, once a day, learned only', () => {
  const skill = createSkill({
    name: '9 点的老样子',
    apps: [{ id: 'a', label: 'Chrome' }, { id: 'b', label: 'Code' }],
    source: 'learned',
    typicalHour: 9.1
  }, new Date(2026, 0, 5, 12, 0).getTime());
  assert.equal(skillDue(skill, new Date(2026, 0, 6, 9, 20).getTime()), true);
  assert.equal(skillDue(skill, new Date(2026, 0, 6, 15, 0).getTime()), false);
  skill.lastProposedAt = new Date(2026, 0, 6, 9, 5).getTime();
  assert.equal(skillDue(skill, new Date(2026, 0, 6, 9, 40).getTime()), false, 'already proposed today');

  const manual = createSkill({ name: '开工', apps: [{ id: 'a', label: 'Chrome' }], source: 'manual' });
  assert.equal(skillDue(manual, new Date(2026, 0, 6, 9, 20).getTime()), false);
});

test('feedback strengthens accepted skills and forgets twice-rejected learned ones', () => {
  const skill = createSkill({
    name: '老样子',
    apps: [{ id: 'a', label: 'Chrome' }],
    source: 'learned',
    typicalHour: 9
  });
  assert.equal(applyFeedback(skill, true), false);
  assert.equal(skill.accepts, 1);
  assert.ok(skill.strength > 0.6);
  assert.equal(applyFeedback(skill, false), false);
  assert.equal(applyFeedback(skill, false), true, 'second rejection forgets');

  const manual = createSkill({ name: '开工', apps: [{ id: 'a', label: 'Chrome' }], source: 'manual' });
  applyFeedback(manual, false);
  assert.equal(applyFeedback(manual, false), false, 'manual skills are never auto-forgotten');
});

test('normalizeSkills round-trips and drops junk', () => {
  const skill = createSkill({ name: '开工', apps: [{ id: 'a', label: 'Chrome' }], source: 'manual' });
  const restored = normalizeSkills([skill, { junk: true }, null]);
  assert.equal(restored.length, 1);
  assert.equal(restored[0].name, '开工');
  assert.deepEqual(normalizeSkills('nope'), []);
});
