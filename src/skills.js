'use strict';

// Procedural learning: from "knowing" to "doing". The perception log
// records app transitions locally; this module mines it for routines —
// ordered app sequences the user repeats at similar times of day — and
// turns them into skills she can propose ("老样子？") and, only after
// the user confirms, execute through the existing gated app launcher.
// Skills can also be taught manually. Rejected skills fade and are
// forgotten; nothing runs without confirmation.

const SESSION_GAP_MS = 30 * 60 * 1000;
const SESSION_WINDOW_MS = 20 * 60 * 1000;
const MIN_OCCURRENCES = 4;
const MIN_DAYS = 3;
const MAX_SKILL_APPS = 5;

function dayKey(at) {
  const date = new Date(at);
  return `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`;
}

// Split the transition log into sittings: a new sitting starts after a
// long gap; within its first minutes, the ordered distinct apps are
// the routine candidate (what the user opens when they sit down).
function extractSessions(log) {
  const entries = (Array.isArray(log) ? log : [])
    .filter((entry) => entry && Number(entry.at) && typeof entry.app === 'string' && entry.app)
    .sort((x, y) => x.at - y.at);
  const sessions = [];
  let current = null;
  for (const entry of entries) {
    if (!current || entry.at - current.lastAt >= SESSION_GAP_MS) {
      current = { startedAt: entry.at, lastAt: entry.at, apps: [] };
      sessions.push(current);
    }
    current.lastAt = entry.at;
    if (entry.at - current.startedAt <= SESSION_WINDOW_MS
      && !current.apps.includes(entry.app)
      && current.apps.length < MAX_SKILL_APPS) {
      current.apps.push(entry.app);
    }
  }
  return sessions.filter((session) => session.apps.length >= 2);
}

// Find ordered prefixes repeated across days at similar hours.
function mineRoutines(log, options = {}) {
  const minOccurrences = options.minOccurrences || MIN_OCCURRENCES;
  const minDays = options.minDays || MIN_DAYS;
  const sessions = extractSessions(log);
  const counts = new Map();
  for (const session of sessions) {
    for (let length = 2; length <= session.apps.length; length += 1) {
      const apps = session.apps.slice(0, length);
      const key = apps.join('→');
      if (!counts.has(key)) counts.set(key, { apps, hits: [] });
      counts.get(key).hits.push(session.startedAt);
    }
  }
  const candidates = [];
  for (const { apps, hits } of counts.values()) {
    if (hits.length < minOccurrences) continue;
    const days = new Set(hits.map(dayKey));
    if (days.size < minDays) continue;
    const hours = hits.map((at) => new Date(at).getHours() + new Date(at).getMinutes() / 60)
      .sort((x, y) => x - y);
    const typicalHour = hours[Math.floor(hours.length / 2)];
    const spread = hours[hours.length - 1] - hours[0];
    if (spread > 4) continue; // same sequence all over the clock is not a routine
    candidates.push({ apps, occurrences: hits.length, days: days.size, typicalHour });
  }
  // Prefer longer, more frequent routines; drop prefixes of a kept one.
  candidates.sort((x, y) => (y.apps.length - x.apps.length) || (y.occurrences - x.occurrences));
  const kept = [];
  for (const candidate of candidates) {
    const covered = kept.some((other) => candidate.apps.every((app, index) => other.apps[index] === app));
    if (!covered) kept.push(candidate);
  }
  return kept.slice(0, 5);
}

let skillCounter = 0;
function makeSkillId(now) {
  skillCounter += 1;
  return `skill-${now.toString(36)}-${skillCounter.toString(36)}`;
}

function createSkill({ name, apps, source, typicalHour }, now = Date.now()) {
  return {
    id: makeSkillId(now),
    name: String(name || '').trim().slice(0, 24) || '老样子',
    // apps: [{ id, label }] referencing the scanned-app whitelist
    apps: (Array.isArray(apps) ? apps : []).slice(0, MAX_SKILL_APPS),
    source: source === 'learned' ? 'learned' : 'manual',
    typicalHour: Number.isFinite(typicalHour) ? typicalHour : null,
    strength: source === 'learned' ? 0.6 : 0.9,
    accepts: 0,
    rejects: 0,
    rejectStreak: 0,
    createdAt: now,
    lastProposedAt: 0,
    lastRunAt: 0
  };
}

function normalizeSkills(raw) {
  if (!Array.isArray(raw)) return [];
  return raw
    .filter((skill) => skill && typeof skill.id === 'string' && Array.isArray(skill.apps) && skill.apps.length >= 1)
    .slice(0, 30)
    .map((skill) => ({
      ...createSkill(skill, Number(skill.createdAt) || Date.now()),
      id: skill.id,
      strength: Math.min(1, Math.max(0, Number(skill.strength) || 0.6)),
      accepts: Math.max(0, Math.floor(Number(skill.accepts) || 0)),
      rejects: Math.max(0, Math.floor(Number(skill.rejects) || 0)),
      rejectStreak: Math.max(0, Math.floor(Number(skill.rejectStreak) || 0)),
      lastProposedAt: Number(skill.lastProposedAt) || 0,
      lastRunAt: Number(skill.lastRunAt) || 0
    }));
}

// A learned skill is due near its typical hour, once a day at most.
function skillDue(skill, now = Date.now()) {
  if (skill.source !== 'learned' || skill.typicalHour === null) return false;
  if (skill.rejectStreak >= 2) return false;
  const date = new Date(now);
  const hour = date.getHours() + date.getMinutes() / 60;
  if (Math.abs(hour - skill.typicalHour) > 1) return false;
  if (skill.lastProposedAt && dayKey(skill.lastProposedAt) === dayKey(now)) return false;
  if (skill.lastRunAt && dayKey(skill.lastRunAt) === dayKey(now)) return false;
  return true;
}

// Returns true when the skill should be forgotten.
function applyFeedback(skill, accepted, now = Date.now()) {
  if (accepted) {
    skill.accepts += 1;
    skill.rejectStreak = 0;
    skill.strength = Math.min(1, skill.strength + 0.15);
    skill.lastRunAt = now;
    return false;
  }
  skill.rejects += 1;
  skill.rejectStreak += 1;
  skill.strength = Math.max(0, skill.strength - 0.25);
  return skill.rejectStreak >= 2 && skill.source === 'learned';
}

function skillLabel(skill) {
  return skill.apps.map((app) => app.label).join('、');
}

module.exports = {
  MIN_OCCURRENCES,
  MIN_DAYS,
  MAX_SKILL_APPS,
  extractSessions,
  mineRoutines,
  createSkill,
  normalizeSkills,
  skillDue,
  applyFeedback,
  skillLabel
};
