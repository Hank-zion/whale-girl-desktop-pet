const test = require('node:test');
const assert = require('node:assert/strict');
const {
  createDriveState,
  normalizeDriveState,
  noteInteraction,
  tickDrives,
  chooseInitiative,
  recordInitiative,
  publicDriveState
} = require('../src/drives');

const HOUR = 60 * 60 * 1000;
const T0 = new Date(2026, 0, 5, 15, 0, 0).getTime(); // Monday 15:00

function situation(overrides = {}) {
  return {
    category: 'coding',
    label: '写代码',
    sessionMinutes: 30,
    idleMinutes: 0,
    away: false,
    quiet: false,
    timeBand: '下午',
    summary: '',
    ...overrides
  };
}

test('companion drive grows while ignored and drops on interaction', () => {
  const state = createDriveState(T0);
  state.lastInteractionAt = T0 - 3 * HOUR;
  tickDrives(state, { now: T0 + 2 * HOUR, situation: situation() });
  assert.ok(state.companion > 0.45, `companion=${state.companion}`);
  noteInteraction(state, T0 + 2 * HOUR);
  assert.ok(state.companion <= 0.12);
});

test('curiosity jumps on new insights, care rises on long sessions', () => {
  const state = createDriveState(T0);
  tickDrives(state, { now: T0 + HOUR, situation: situation(), insightsTotal: 2, autoTotal: 3 });
  assert.ok(state.curiosity >= 0.85, `curiosity=${state.curiosity}`);
  const careBefore = state.care;
  tickDrives(state, {
    now: T0 + 2 * HOUR,
    situation: situation({ sessionMinutes: 150 }),
    insightsTotal: 2,
    autoTotal: 3
  });
  assert.ok(state.care > careBefore + 0.2, `care=${state.care}`);
});

test('chooseInitiative respects gates, budget, interval and threshold', () => {
  const state = createDriveState(T0);
  state.companion = 0.95;
  const ctx = { now: T0, situation: situation(), activityLevel: 'normal', blocked: false };
  assert.equal(chooseInitiative(state, ctx).drive, 'companion');
  assert.equal(chooseInitiative(state, { ...ctx, situation: situation({ quiet: true }) }), null);
  assert.equal(chooseInitiative(state, { ...ctx, situation: situation({ away: true }) }), null);
  assert.equal(chooseInitiative(state, { ...ctx, situation: situation({ timeBand: '深夜' }) }), null);
  assert.equal(chooseInitiative(state, { ...ctx, blocked: true }), null);

  recordInitiative(state, 'companion', T0);
  assert.equal(state.companion, 0.15);
  assert.equal(state.initiativesToday, 1);
  state.curiosity = 0.95;
  assert.equal(chooseInitiative(state, { ...ctx, now: T0 + 30 * 60 * 1000 }), null, 'min interval');
  assert.equal(chooseInitiative(state, { ...ctx, now: T0 + 3 * HOUR }), null, 'pending unanswered');
  noteInteraction(state, T0 + 3 * HOUR); // clears pending (late, but resets streak path)
  state.pendingInitiativeAt = 0;
  assert.equal(chooseInitiative(state, { ...ctx, now: T0 + 3 * HOUR }).drive, 'curiosity');

  state.initiativesToday = 3;
  assert.equal(chooseInitiative(state, { ...ctx, now: T0 + 6 * HOUR }), null, 'daily budget');
  assert.ok(chooseInitiative(state, { ...ctx, now: T0 + 26 * HOUR }), 'new day resets budget');
});

test('ignored initiatives raise the bar; responding resets the streak', () => {
  const state = createDriveState(T0);
  state.companion = 0.95;
  recordInitiative(state, 'companion', T0);
  tickDrives(state, { now: T0 + 11 * 60 * 1000, situation: situation() });
  assert.equal(state.ignoredStreak, 1);
  assert.equal(state.pendingInitiativeAt, 0);

  state.curiosity = 0.95;
  recordInitiative(state, 'curiosity', T0 + HOUR);
  const responded = noteInteraction(state, T0 + HOUR + 5 * 60 * 1000);
  assert.equal(responded, true);
  assert.equal(state.ignoredStreak, 0);
});

test('activity profiles change threshold and budget', () => {
  const state = createDriveState(T0);
  state.play = 0.7;
  const base = { now: T0, situation: situation({ timeBand: '夜晚' }), blocked: false };
  assert.equal(chooseInitiative(state, { ...base, activityLevel: 'quiet' }), null);
  assert.equal(chooseInitiative(state, { ...base, activityLevel: 'normal' }), null);
  assert.equal(chooseInitiative(state, { ...base, activityLevel: 'lively' }).drive, 'play');
});

test('state survives normalization round-trip', () => {
  const state = createDriveState(T0);
  state.companion = 0.5;
  state.initiativesToday = 2;
  const restored = normalizeDriveState(JSON.parse(JSON.stringify(state)), T0);
  assert.equal(restored.companion, 0.5);
  assert.equal(restored.initiativesToday, 2);
  const pub = publicDriveState(restored);
  assert.equal(pub.companion, 50);
});
