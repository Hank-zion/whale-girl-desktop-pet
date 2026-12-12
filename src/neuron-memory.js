'use strict';

// Neuron-style associative memory for the desktop pet.
//
// This is not a trained neural network and needs no embedding API. Each
// remembered fact is a "neuron"; related facts are joined by weighted
// "synapses". Recall works by spreading activation: the user's message
// directly activates matching neurons, activation then propagates along
// synapses so associated memories surface too. Memories that are recalled
// together grow stronger connections (Hebbian learning: fire together,
// wire together), memories that are never used slowly fade, and a new
// memory that contradicts an old one inhibits it instead of merging.
//
// Everything is local and deterministic, so it works offline, costs no
// API calls, and is unit-testable without Electron.

const MAX_NEURONS = 300;
const MAX_SYNAPSES_PER_NEURON = 12;
const DAY_MS = 24 * 60 * 60 * 1000;

// How slowly each kind of memory fades (time constant, in days).
const DECAY_TAU_DAYS = {
  core: 365,
  person: 240,
  preference: 180,
  routine: 150,
  fact: 120,
  // Insights are hypotheses formed by reflection, not facts: they fade
  // faster and must be re-earned by later reflections or recall.
  insight: 90,
  episode: 45
};

const STOP_CHARS = new Set('我你他她它的了是在和与就都也很有一个没这那吗呢吧啊呀哦嗯请帮把被让给对从到又再还只更最太'.split(''));
const STOP_TOKENS = new Set([
  '记住', '记得', '喜欢', '讨厌', '知道', '觉得', '可以', '什么', '怎么',
  '今天', '明天', '昨天', '现在', '时候', '一下', '一点', '这个', '那个'
]);

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

function normalizeText(text) {
  return String(text || '').trim().replace(/\s+/g, ' ').slice(0, 200);
}

// Tokenize mixed Chinese / Latin text without a segmenter: CJK bigrams and
// trigrams carry most of the meaning for short facts, Latin words and
// numbers are kept whole.
function tokenize(text) {
  const source = normalizeText(text).toLowerCase();
  const tokens = new Set();
  for (const match of source.matchAll(/[a-z][a-z0-9_-]{1,}|\d+(?:\.\d+)?/g)) {
    tokens.add(match[0]);
  }
  for (const run of source.match(/[\u3400-\u9fff]+/g) || []) {
    // Bigrams only: trigrams dilute similarity so much that two facts
    // sharing one clear concept （健身 / 健身后喝蛋白粉） fail to link.
    for (let i = 0; i + 2 <= run.length; i += 1) {
      const token = run.slice(i, i + 2);
      if (STOP_TOKENS.has(token)) continue;
      if ([...token].every((char) => STOP_CHARS.has(char))) continue;
      if (STOP_CHARS.has(token[0]) && !STOP_CHARS.has(token[1])) continue;
      tokens.add(token);
    }
    if (run.length === 1 && !STOP_CHARS.has(run)) tokens.add(run);
  }
  return tokens;
}

function keywordsOf(text) {
  return [...tokenize(text)].slice(0, 24);
}

function similarity(textA, textB, tokensA, tokensB) {
  const a = tokensA || tokenize(textA);
  const b = tokensB || tokenize(textB);
  if (!a.size || !b.size) return 0;
  let shared = 0;
  for (const token of a) if (b.has(token)) shared += 1;
  return shared / Math.sqrt(a.size * b.size);
}

function classify(text) {
  const aboutPerson = /妈妈|爸爸|父母|老婆|老公|女朋友|男朋友|朋友|同事|老板|老师|同学|弟弟|妹妹|哥哥|姐姐|孩子|女儿|儿子|猫|狗/.test(text);
  if (aboutPerson && !/我叫|我的名字/.test(text)) {
    // "妈妈住在杭州" is about mom, not a core fact about the user.
    return { kind: 'person', importance: /生日|过敏/.test(text) ? 0.88 : 0.8 };
  }
  if (/我叫|我的名字|我的生日|我生日|过敏|我住在|家住|我的电话|手机号|身份证|血型|身高|体重/.test(text)) {
    return { kind: 'core', importance: 0.95 };
  }
  if (/每天|每周|每月|早上|上午|中午|下午|晚上|睡前|起床|健身|跑步|上班|下班|开会|上课/.test(text)) {
    return { kind: 'routine', importance: 0.75 };
  }
  if (/喜欢|讨厌|爱吃|不吃|偏好|最爱|受不了|害怕|习惯/.test(text)) {
    return { kind: 'preference', importance: 0.7 };
  }
  if (/昨天|前天|上次|刚才|去了|吃了|看了|买了|遇到/.test(text)) {
    return { kind: 'episode', importance: 0.45 };
  }
  return { kind: 'fact', importance: 0.6 };
}

function polarity(text) {
  if (/不喜欢|讨厌|厌恶|不想|不要|不再|戒了|戒掉|没兴趣|受不了|不吃|不喝|别再/.test(text)) return -1;
  if (/喜欢|爱吃|爱喝|最爱|想要|想去|偏好/.test(text)) return 1;
  return 0;
}

let idCounter = 0;
function makeId(now) {
  idCounter += 1;
  return `n-${now.toString(36)}-${idCounter.toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

function createBrain() {
  return {
    version: 2,
    neurons: [],
    synapses: [],
    meta: {
      extractionDay: '',
      extractionCallsToday: 0,
      extractionCallsTotal: 0,
      autoAddedTotal: 0,
      lastExtractionAt: 0,
      lastReflectionAt: 0,
      reflectionCallsTotal: 0,
      insightsTotal: 0,
      // Insights the user deleted: reflection must not re-form them.
      insightBlacklist: []
    }
  };
}

function normalizeMeta(raw) {
  const meta = createBrain().meta;
  if (!raw || typeof raw !== 'object') return meta;
  return {
    extractionDay: typeof raw.extractionDay === 'string' ? raw.extractionDay : '',
    extractionCallsToday: Math.max(0, Math.floor(Number(raw.extractionCallsToday) || 0)),
    extractionCallsTotal: Math.max(0, Math.floor(Number(raw.extractionCallsTotal) || 0)),
    autoAddedTotal: Math.max(0, Math.floor(Number(raw.autoAddedTotal) || 0)),
    lastExtractionAt: Number(raw.lastExtractionAt) || 0,
    lastReflectionAt: Number(raw.lastReflectionAt) || 0,
    reflectionCallsTotal: Math.max(0, Math.floor(Number(raw.reflectionCallsTotal) || 0)),
    insightsTotal: Math.max(0, Math.floor(Number(raw.insightsTotal) || 0)),
    insightBlacklist: Array.isArray(raw.insightBlacklist)
      ? raw.insightBlacklist.filter((item) => typeof item === 'string').slice(-50)
      : []
  };
}

function normalizeNeuron(raw, now) {
  const text = normalizeText(raw?.text);
  if (!text) return null;
  const guessed = classify(text);
  const kind = DECAY_TAU_DAYS[raw?.kind] ? raw.kind : guessed.kind;
  return {
    id: typeof raw?.id === 'string' && raw.id ? raw.id : makeId(now),
    text,
    kind,
    source: ['manual', 'auto', 'tool', 'reflection'].includes(raw?.source) ? raw.source : 'manual',
    importance: clamp(Number(raw?.importance) || guessed.importance, 0.1, 1),
    strength: clamp(Number(raw?.strength) || 0.65, 0.03, 1),
    keywords: Array.isArray(raw?.keywords) && raw.keywords.length
      ? raw.keywords.filter((item) => typeof item === 'string').slice(0, 24)
      : keywordsOf(text),
    createdAt: Number(raw?.createdAt) || now,
    updatedAt: Number(raw?.updatedAt) || now,
    lastActivatedAt: Number(raw?.lastActivatedAt) || 0,
    lastDecayAt: Number(raw?.lastDecayAt) || now,
    activations: Math.max(0, Math.floor(Number(raw?.activations) || 0))
  };
}

function synapseKey(a, b) {
  return a < b ? `${a}|${b}` : `${b}|${a}`;
}

function normalizeBrain(raw, now = Date.now()) {
  const brain = createBrain();
  brain.meta = normalizeMeta(raw?.meta);
  const sourceNeurons = Array.isArray(raw?.neurons)
    ? raw.neurons
    : (Array.isArray(raw?.facts) ? raw.facts.map((text) => ({ text })) : []);
  const seenText = new Set();
  for (const item of sourceNeurons) {
    const neuron = normalizeNeuron(item, now);
    if (!neuron || seenText.has(neuron.text)) continue;
    seenText.add(neuron.text);
    brain.neurons.push(neuron);
    if (brain.neurons.length >= MAX_NEURONS) break;
  }
  const ids = new Set(brain.neurons.map((neuron) => neuron.id));
  const seenSynapses = new Set();
  for (const item of Array.isArray(raw?.synapses) ? raw.synapses : []) {
    if (!ids.has(item?.a) || !ids.has(item?.b) || item.a === item.b) continue;
    const key = synapseKey(item.a, item.b);
    if (seenSynapses.has(key)) continue;
    seenSynapses.add(key);
    const directed = item.directed === true;
    const [a, b] = directed || item.a < item.b ? [item.a, item.b] : [item.b, item.a];
    brain.synapses.push({
      a,
      b,
      weight: clamp(Number(item.weight) || 0, -0.9, 0.95),
      ...(directed ? { directed: true } : {}),
      updatedAt: Number(item.updatedAt) || now
    });
  }
  // Migrated flat facts (or a brain that lost its synapses) get linked by
  // textual relatedness so association works from the first chat.
  if (!brain.synapses.length && brain.neurons.length > 1) {
    for (let i = 0; i < brain.neurons.length; i += 1) {
      for (let j = i + 1; j < brain.neurons.length; j += 1) {
        linkIfRelated(brain, brain.neurons[i], brain.neurons[j], now);
      }
    }
  }
  pruneSynapses(brain);
  return brain;
}

function findSynapse(brain, a, b) {
  const key = synapseKey(a, b);
  return brain.synapses.find((synapse) => synapseKey(synapse.a, synapse.b) === key);
}

function setSynapse(brain, a, b, weight, now, options = {}) {
  const existing = findSynapse(brain, a, b);
  if (existing) {
    existing.weight = clamp(weight, -0.9, 0.95);
    existing.updatedAt = now;
    if (options.directed) {
      // Inhibition has a direction: the newer memory suppresses the old
      // one, never the other way around.
      existing.a = a;
      existing.b = b;
      existing.directed = true;
    }
    return existing;
  }
  const [first, second] = options.directed || a < b ? [a, b] : [b, a];
  const synapse = {
    a: first,
    b: second,
    weight: clamp(weight, -0.9, 0.95),
    ...(options.directed ? { directed: true } : {}),
    updatedAt: now
  };
  brain.synapses.push(synapse);
  return synapse;
}

function linkIfRelated(brain, left, right, now) {
  const sim = similarity(left.text, right.text, new Set(left.keywords), new Set(right.keywords));
  if (sim < 0.12) return null;
  // One shared concept is already a real association for short facts.
  return setSynapse(brain, left.id, right.id, clamp(sim * 2.4, 0.3, 0.85), now);
}

function pruneSynapses(brain) {
  brain.synapses = brain.synapses.filter((synapse) => Math.abs(synapse.weight) >= 0.03);
  const byNeuron = new Map();
  for (const synapse of brain.synapses) {
    for (const id of [synapse.a, synapse.b]) {
      if (!byNeuron.has(id)) byNeuron.set(id, []);
      byNeuron.get(id).push(synapse);
    }
  }
  const keep = new Set();
  for (const list of byNeuron.values()) {
    list
      .slice()
      .sort((x, y) => Math.abs(y.weight) - Math.abs(x.weight))
      .slice(0, MAX_SYNAPSES_PER_NEURON)
      .forEach((synapse) => keep.add(synapse));
  }
  brain.synapses = brain.synapses.filter((synapse) => keep.has(synapse));
}

function strengthFloor(neuron) {
  if (neuron.kind === 'core') return 0.4;
  if (neuron.importance >= 0.85) return 0.3;
  return 0.06;
}

// Fading is lazy: applied when the brain is touched, based on how long it
// has been since the last decay pass. Explicit memories fade toward a
// floor instead of being silently deleted; only the user deletes.
function applyDecay(brain, now = Date.now()) {
  for (const neuron of brain.neurons) {
    const days = (now - (neuron.lastDecayAt || now)) / DAY_MS;
    if (days <= 0.01) continue;
    const tau = DECAY_TAU_DAYS[neuron.kind] || DECAY_TAU_DAYS.fact;
    neuron.strength = Math.max(strengthFloor(neuron), neuron.strength * Math.exp(-days / tau));
    neuron.lastDecayAt = now;
  }
  for (const synapse of brain.synapses) {
    const days = (now - (synapse.updatedAt || now)) / DAY_MS;
    if (days <= 0.01) continue;
    synapse.weight *= Math.exp(-days / 240);
    synapse.updatedAt = now;
  }
  pruneSynapses(brain);
}

function addMemory(brain, rawText, options = {}) {
  const now = options.now || Date.now();
  const text = normalizeText(rawText);
  if (!text) return { ok: false, error: '记忆内容为空。' };
  applyDecay(brain, now);
  const tokens = tokenize(text);

  let best = null;
  let bestSim = 0;
  for (const neuron of brain.neurons) {
    const sim = neuron.text === text
      ? 1
      : similarity(text, neuron.text, tokens, new Set(neuron.keywords));
    if (sim > bestSim) {
      bestSim = sim;
      best = neuron;
    }
  }

  const newPolarity = polarity(text);
  const contradicts = best
    && bestSim >= 0.4
    && newPolarity !== 0
    && polarity(best.text) !== 0
    && polarity(best.text) !== newPolarity;

  if (best && !contradicts && (bestSim >= 0.78 || best.text === text)) {
    // Same memory said again: reinforce the existing neuron instead of
    // storing a duplicate. A longer phrasing replaces the shorter one.
    if (text.length > best.text.length) {
      best.text = text;
      best.keywords = keywordsOf(text);
    }
    const boost = options.source === 'auto' && best.source !== 'auto' ? 0.15 : 0.35;
    best.strength = clamp(best.strength + (1 - best.strength) * boost, 0, 1);
    if (options.source === 'manual') best.source = 'manual';
    best.importance = Math.max(best.importance, classify(text).importance);
    best.activations += 1;
    best.updatedAt = now;
    best.lastActivatedAt = now;
    best.lastDecayAt = now;
    return { ok: true, neuron: best, merged: true, created: false };
  }

  let evicted = null;
  if (brain.neurons.length >= MAX_NEURONS) {
    const candidate = brain.neurons
      .filter((neuron) => neuron.kind !== 'core')
      .sort((x, y) => (x.strength + x.importance) - (y.strength + y.importance))[0];
    if (!candidate) return { ok: false, error: `记忆最多 ${MAX_NEURONS} 条，先删一条。` };
    evicted = candidate;
    removeNeuron(brain, candidate.id);
  }

  const classified = classify(text);
  const kind = DECAY_TAU_DAYS[options.kind] ? options.kind : classified.kind;
  const importance = Number(options.importance) || (kind === 'core' ? 0.95 : kind === 'insight' ? 0.8 : classified.importance);
  const neuron = {
    id: makeId(now),
    text,
    kind,
    source: ['manual', 'auto', 'tool', 'reflection'].includes(options.source) ? options.source : 'manual',
    importance,
    strength: clamp(
      Number(options.strength) || (kind === 'core' ? 0.9 : 0.72),
      0.03,
      1
    ),
    keywords: [...tokens].slice(0, 24),
    createdAt: now,
    updatedAt: now,
    lastActivatedAt: now,
    lastDecayAt: now,
    activations: 1
  };
  brain.neurons.push(neuron);

  if (contradicts) {
    // "我不喜欢咖啡了" after "我喜欢咖啡": keep both, but the old neuron
    // is weakened and wired with an inhibitory synapse so recall prefers
    // the newer truth.
    best.strength = Math.max(strengthFloor(best), best.strength * 0.3);
    best.updatedAt = now;
    setSynapse(brain, neuron.id, best.id, -0.6, now, { directed: true });
  }
  for (const other of brain.neurons) {
    if (other.id === neuron.id) continue;
    if (contradicts && other.id === best.id) continue;
    linkIfRelated(brain, neuron, other, now);
  }
  pruneSynapses(brain);
  return { ok: true, neuron, merged: false, created: true, contradicted: contradicts ? best : null, evicted };
}

function removeNeuron(brain, idOrText) {
  const index = brain.neurons.findIndex(
    (neuron) => neuron.id === idOrText || neuron.text === idOrText
  );
  if (index < 0) return false;
  const [removed] = brain.neurons.splice(index, 1);
  brain.synapses = brain.synapses.filter(
    (synapse) => synapse.a !== removed.id && synapse.b !== removed.id
  );
  if (removed.kind === 'insight' && brain.meta) {
    brain.meta.insightBlacklist = [...(brain.meta.insightBlacklist || []), removed.text].slice(-50);
  }
  return true;
}

// Spreading-activation recall. Returns the memories this message should
// wake up, strongest first, and (by default) reinforces them plus the
// synapses between memories that fired together.
function recall(brain, query, options = {}) {
  const now = options.now || Date.now();
  const limit = options.limit || 6;
  const reinforce = options.reinforce !== false;
  applyDecay(brain, now);
  if (!brain.neurons.length) return [];

  const queryTokens = tokenize(query);
  // Category questions ("我喜欢什么") share no keywords with the facts
  // themselves, so they directly activate that kind of neuron.
  const kindIntent = /喜欢什么|爱吃|爱喝|偏好|口味/.test(String(query || ''))
    ? 'preference'
    : /作息|习惯|每周|每天|什么时候.*(健身|跑步|上班|睡觉)/.test(String(query || ''))
      ? 'routine'
      : null;
  const activation = new Map();
  for (const neuron of brain.neurons) {
    let direct = similarity(query, neuron.text, queryTokens, new Set(neuron.keywords));
    // An exact keyword phrase in the message is a strong direct hit even
    // when the whole sentence is long.
    const phraseHit = neuron.keywords.some(
      (keyword) => keyword.length >= 2 && String(query || '').includes(keyword)
    );
    if (phraseHit) direct = Math.max(direct, 0.45);
    if (kindIntent && neuron.kind === kindIntent) direct = Math.max(direct, 0.5);
    // "想喝点什么" shares no keyword with "喜欢喝手冲咖啡" beyond 喝.
    const queryText = String(query || '');
    if (/喝点什么|喝什么|喝啥|推荐.*喝|饮品/.test(queryText) && /喝/.test(neuron.text)) direct = Math.max(direct, 0.4);
    if (/吃点什么|吃什么|吃啥|推荐.*吃|美食/.test(queryText) && /吃|讨厌/.test(neuron.text)) direct = Math.max(direct, 0.4);
    if (direct > 0.03) activation.set(neuron.id, direct);
  }
  if (!activation.size) return [];

  const adjacency = new Map();
  for (const synapse of brain.synapses) {
    if (!adjacency.has(synapse.a)) adjacency.set(synapse.a, []);
    if (!adjacency.has(synapse.b)) adjacency.set(synapse.b, []);
    adjacency.get(synapse.a).push({ id: synapse.b, weight: synapse.weight });
    if (!synapse.directed) {
      adjacency.get(synapse.b).push({ id: synapse.a, weight: synapse.weight });
    }
  }
  // Two propagation rounds: association of association, with damping.
  for (let round = 0; round < 2; round += 1) {
    const spread = new Map();
    for (const [id, value] of activation) {
      for (const edge of adjacency.get(id) || []) {
        const signal = value * edge.weight * 0.55;
        spread.set(edge.id, (spread.get(edge.id) || 0) + signal);
      }
    }
    for (const [id, signal] of spread) {
      activation.set(id, clamp((activation.get(id) || 0) + signal, -0.5, 1.5));
    }
  }

  const byId = new Map(brain.neurons.map((neuron) => [neuron.id, neuron]));
  const results = [...activation.entries()]
    .map(([id, value]) => {
      const neuron = byId.get(id);
      const recencyDays = neuron.lastActivatedAt
        ? (now - neuron.lastActivatedAt) / DAY_MS
        : 365;
      const recencyBoost = 1 + 0.15 * Math.exp(-recencyDays / 14);
      const score = value * (0.55 + 0.45 * neuron.strength) * recencyBoost
        * (neuron.kind === 'insight' ? 1.15 : 1)
        + neuron.importance * 0.03;
      return { neuron, activation: value, score };
    })
    .filter((item) => item.activation >= 0.08)
    .sort((x, y) => y.score - x.score)
    .slice(0, limit);

  if (reinforce && results.length) {
    for (const { neuron, activation: value } of results) {
      neuron.strength = clamp(
        neuron.strength + (1 - neuron.strength) * 0.1 * clamp(value, 0, 1),
        0,
        1
      );
      neuron.activations += 1;
      neuron.lastActivatedAt = now;
      neuron.lastDecayAt = now;
    }
    for (let i = 0; i < results.length; i += 1) {
      for (let j = i + 1; j < results.length; j += 1) {
        const left = results[i];
        const right = results[j];
        const existing = findSynapse(brain, left.neuron.id, right.neuron.id);
        if (existing && existing.weight < 0) continue; // keep inhibition
        const gain = 0.14 * Math.min(left.activation, right.activation);
        const weight = existing
          ? existing.weight + (1 - existing.weight) * gain
          : clamp(gain, 0.05, 0.5);
        setSynapse(brain, left.neuron.id, right.neuron.id, weight, now);
      }
    }
    pruneSynapses(brain);
  }

  return results.map(({ neuron, activation: value, score }) => ({
    id: neuron.id,
    text: neuron.text,
    kind: neuron.kind,
    strength: neuron.strength,
    activation: value,
    score
  }));
}

// Core memories (name, birthday, allergies...) should be present even when
// the current topic does not activate them.
function coreMemories(brain, limit = 3) {
  return brain.neurons
    .filter((neuron) => neuron.kind === 'core' || neuron.importance >= 0.9)
    .sort((x, y) => y.strength - x.strength)
    .slice(0, limit)
    .map((neuron) => ({ id: neuron.id, text: neuron.text, kind: neuron.kind, strength: neuron.strength }));
}

function listFacts(brain) {
  return brain.neurons
    .slice()
    .sort((x, y) => (y.strength + y.importance) - (x.strength + x.importance))
    .map((neuron) => neuron.text);
}

function publicState(brain) {
  const connections = new Map();
  for (const synapse of brain.synapses) {
    connections.set(synapse.a, (connections.get(synapse.a) || 0) + 1);
    connections.set(synapse.b, (connections.get(synapse.b) || 0) + 1);
  }
  return {
    facts: listFacts(brain),
    neurons: brain.neurons
      .slice()
      .sort((x, y) => (y.strength + y.importance) - (x.strength + x.importance))
      .map((neuron) => ({
        id: neuron.id,
        text: neuron.text,
        kind: neuron.kind,
        source: neuron.source || 'manual',
        strength: Math.round(neuron.strength * 100) / 100,
        importance: neuron.importance,
        activations: neuron.activations,
        connections: connections.get(neuron.id) || 0,
        lastActivatedAt: neuron.lastActivatedAt
      })),
    synapses: brain.synapses.map((synapse) => ({
      a: synapse.a,
      b: synapse.b,
      weight: Math.round(synapse.weight * 100) / 100
    })),
    stats: {
      neurons: brain.neurons.length,
      synapses: brain.synapses.length,
      maxNeurons: MAX_NEURONS,
      autoNeurons: brain.neurons.filter((neuron) => neuron.source === 'auto').length,
      insightNeurons: brain.neurons.filter((neuron) => neuron.kind === 'insight').length,
      lastReflectionAt: brain.meta?.lastReflectionAt || 0,
      reflectionCallsTotal: brain.meta?.reflectionCallsTotal || 0,
      extractionCallsToday: brain.meta?.extractionCallsToday || 0,
      extractionCallsTotal: brain.meta?.extractionCallsTotal || 0,
      autoAddedTotal: brain.meta?.autoAddedTotal || 0,
      lastExtractionAt: brain.meta?.lastExtractionAt || 0
    }
  };
}

// The on-disk shape keeps a `facts` mirror (strongest 30) so an older
// build that only understands the flat list can still read the file.
function serializeBrain(brain) {
  return {
    version: 2,
    facts: listFacts(brain).slice(0, 30),
    neurons: brain.neurons,
    synapses: brain.synapses,
    meta: normalizeMeta(brain.meta)
  };
}

function linkNeurons(brain, a, b, weight, now = Date.now()) {
  const synapse = setSynapse(brain, a, b, weight, now);
  pruneSynapses(brain);
  return synapse;
}

module.exports = {
  linkNeurons,
  MAX_NEURONS,
  createBrain,
  normalizeBrain,
  serializeBrain,
  addMemory,
  removeNeuron,
  recall,
  coreMemories,
  applyDecay,
  listFacts,
  publicState,
  tokenize,
  similarity,
  classify
};
