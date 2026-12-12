'use strict';

// Inner drives: the pet's own wants. Four needs rise and fall with
// time, perception, and memory events; when one crosses its threshold
// (and the interruption budget allows), she initiates something of her
// own — walks over, shares an insight, nudges a break, invites play.
// The budget and gates matter more than the drives themselves: an
// initiative that interrupts work or repeats too often turns a partner
// into an alarm clock.

const HOUR_MS = 60 * 60 * 1000;

const ACTIVITY_PROFILES = {
  quiet: { threshold: 0.92, dailyBudget: 1, minIntervalMs: 4 * HOUR_MS },
  normal: { threshold: 0.78, dailyBudget: 3, minIntervalMs: 2 * HOUR_MS },
  lively: { threshold: 0.62, dailyBudget: 5, minIntervalMs: 60 * 60 * 1000 }
};

const DRIVE_LABELS = {
  companion: '陪伴',
  curiosity: '好奇',
  care: '关心',
  play: '玩耍'
};

function clamp01(value) {
  return Math.min(1, Math.max(0, value));
}

function createDriveState(now = Date.now()) {
  return {
    companion: 0.2,
    curiosity: 0.1,
    care: 0.1,
    play: 0.2,
    lastTickAt: now,
    lastInteractionAt: now,
    lastInitiativeAt: 0,
    initiativeDay: '',
    initiativesToday: 0,
    ignoredStreak: 0,
    pendingInitiativeAt: 0,
    seenInsightsTotal: 0,
    seenAutoTotal: 0
  };
}

function normalizeDriveState(raw, now = Date.now()) {
  const state = createDriveState(now);
  if (!raw || typeof raw !== 'object') return state;
  for (const key of ['companion', 'curiosity', 'care', 'play']) {
    if (Number.isFinite(Number(raw[key]))) state[key] = clamp01(Number(raw[key]));
  }
  for (const key of ['lastTickAt', 'lastInteractionAt', 'lastInitiativeAt', 'pendingInitiativeAt']) {
    if (Number(raw[key])) state[key] = Number(raw[key]);
  }
  state.initiativeDay = typeof raw.initiativeDay === 'string' ? raw.initiativeDay : '';
  state.initiativesToday = Math.max(0, Math.floor(Number(raw.initiativesToday) || 0));
  state.ignoredStreak = Math.max(0, Math.floor(Number(raw.ignoredStreak) || 0));
  state.seenInsightsTotal = Math.max(0, Math.floor(Number(raw.seenInsightsTotal) || 0));
  state.seenAutoTotal = Math.max(0, Math.floor(Number(raw.seenAutoTotal) || 0));
  return state;
}

function noteInteraction(state, now = Date.now()) {
  state.lastInteractionAt = now;
  state.companion = Math.min(state.companion, 0.12);
  state.play = Math.min(state.play, 0.25);
  if (state.pendingInitiativeAt && now - state.pendingInitiativeAt < 10 * 60 * 1000) {
    state.ignoredStreak = 0;
    state.pendingInitiativeAt = 0;
    return true;
  }
  return false;
}

// Advance the drives by elapsed time and current context.
// ctx: { now, situation, insightsTotal, autoTotal }
function tickDrives(state, ctx) {
  const now = ctx.now || Date.now();
  const hours = Math.min(4, Math.max(0, (now - state.lastTickAt) / HOUR_MS));
  state.lastTickAt = now;
  const situation = ctx.situation || null;

  // Companionship grows with time since the user last engaged her.
  const sinceInteractionH = (now - state.lastInteractionAt) / HOUR_MS;
  if (!situation?.away) {
    state.companion = clamp01(state.companion + hours * (sinceInteractionH > 1 ? 0.16 : 0.07));
  }

  // Curiosity jumps when reflection or auto-extraction learns something.
  const newInsights = Math.max(0, (ctx.insightsTotal || 0) - state.seenInsightsTotal);
  const newAuto = Math.max(0, (ctx.autoTotal || 0) - state.seenAutoTotal);
  state.seenInsightsTotal = ctx.insightsTotal || 0;
  state.seenAutoTotal = ctx.autoTotal || 0;
  state.curiosity = clamp01(state.curiosity + newInsights * 0.4 + newAuto * 0.12 - hours * 0.02);

  // Care rises with long sessions and late-night work, eases on breaks.
  if (situation && !situation.away) {
    const working = ['coding', 'writing', 'office', 'design', 'meeting'].includes(situation.category);
    if (working && situation.sessionMinutes >= 90) {
      state.care = clamp01(state.care + hours * 0.35);
    } else if (situation.timeBand === '深夜' && working) {
      state.care = clamp01(state.care + hours * 0.3);
    } else {
      state.care = clamp01(state.care - hours * 0.1);
    }
  } else if (situation?.away) {
    state.care = clamp01(state.care - hours * 0.2);
  }

  // Playfulness builds through the day, peaks in the evening.
  const band = situation?.timeBand;
  const playRate = band === '夜晚' ? 0.12 : band === '深夜' ? -0.05 : 0.06;
  if (!situation?.away) state.play = clamp01(state.play + hours * playRate);

  // An initiative nobody responded to within 10 minutes counts as
  // ignored; a streak raises the bar so she backs off on her own.
  if (state.pendingInitiativeAt && now - state.pendingInitiativeAt >= 10 * 60 * 1000) {
    state.pendingInitiativeAt = 0;
    state.ignoredStreak = Math.min(3, state.ignoredStreak + 1);
  }
  return state;
}

// Decide whether she initiates now, and for which drive.
// ctx: { now, situation, activityLevel, blocked } — blocked covers
// renderer-side states main cannot see (sleeping, focus, panel open),
// reported by the renderer or inferred by the caller.
function chooseInitiative(state, ctx) {
  const now = ctx.now || Date.now();
  const profile = ACTIVITY_PROFILES[ctx.activityLevel] || ACTIVITY_PROFILES.normal;
  const situation = ctx.situation;
  if (!situation || situation.away || situation.quiet) return null;
  if (ctx.blocked) return null;
  if (situation.timeBand === '深夜') return null;

  const today = new Date(now).toISOString().slice(0, 10);
  if (state.initiativeDay !== today) {
    state.initiativeDay = today;
    state.initiativesToday = 0;
  }
  if (state.initiativesToday >= profile.dailyBudget) return null;
  if (state.lastInitiativeAt && now - state.lastInitiativeAt < profile.minIntervalMs) return null;
  if (state.pendingInitiativeAt) return null;

  const threshold = Math.min(0.98, profile.threshold + state.ignoredStreak * 0.06);
  const ranked = ['companion', 'curiosity', 'care', 'play']
    .map((drive) => ({ drive, level: state[drive] }))
    .sort((x, y) => y.level - x.level);
  const top = ranked[0];
  if (!top || top.level < threshold) return null;
  return { drive: top.drive, level: top.level };
}

function recordInitiative(state, drive, now = Date.now()) {
  state[drive] = 0.15;
  state.lastInitiativeAt = now;
  state.pendingInitiativeAt = now;
  const today = new Date(now).toISOString().slice(0, 10);
  if (state.initiativeDay !== today) {
    state.initiativeDay = today;
    state.initiativesToday = 0;
  }
  state.initiativesToday += 1;
}

function publicDriveState(state) {
  return {
    companion: Math.round(state.companion * 100),
    curiosity: Math.round(state.curiosity * 100),
    care: Math.round(state.care * 100),
    play: Math.round(state.play * 100),
    initiativesToday: state.initiativesToday,
    ignoredStreak: state.ignoredStreak
  };
}

module.exports = {
  ACTIVITY_PROFILES,
  DRIVE_LABELS,
  createDriveState,
  normalizeDriveState,
  noteInteraction,
  tickDrives,
  chooseInitiative,
  recordInitiative,
  publicDriveState
};
