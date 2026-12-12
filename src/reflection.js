'use strict';

// Reflection / consolidation: the pet periodically "sleeps on" its neuron
// memory and turns fragments into understanding. One small deepseek-flash
// request a day reads a slice of the memory graph and proposes insights
// ("他最近在赶项目，压力偏大"), each stored as an `insight` neuron wired
// back to the source memories it came from. Insights are hypotheses, not
// facts: they must cite sources, pass a confidence gate, fade faster
// than facts, and if the user deletes one, reflection never re-forms it.

const neuronMemory = require('./neuron-memory');
const { isSensitive } = require('./memory-extractor');

// Insights must never conclude health, finance, or identity traits,
// even when the underlying facts are innocuous.
const INSIGHT_SENSITIVE_RE = /疾病|生病|抑郁|焦虑症|癌|肿瘤|残疾|智商|收入|存款|欠款|工资|性取向|政治|宗教/;

const REFLECTION_INTERVAL_MS = 20 * 60 * 60 * 1000;
const MIN_MEMORIES_TO_REFLECT = 8;
const MAX_INSIGHTS_PER_RUN = 3;
const INSIGHT_CONFIDENCE_THRESHOLD = 0.75;
const SLICE_LIMIT = 60;
const DAY_MS = 24 * 60 * 60 * 1000;

function nonInsightNeurons(brain) {
  return brain.neurons.filter((neuron) => neuron.kind !== 'insight');
}

// Cheap local gate: enough material, and either a day has passed or
// several new memories arrived since the last reflection.
function shouldReflect(brain, now = Date.now(), options = {}) {
  const memories = nonInsightNeurons(brain);
  if (memories.length < MIN_MEMORIES_TO_REFLECT) return false;
  if (options.force) return true;
  const last = brain.meta?.lastReflectionAt || 0;
  if (!last) return true;
  if (now - last >= REFLECTION_INTERVAL_MS) return true;
  const fresh = memories.filter((neuron) => neuron.createdAt > last).length;
  return fresh >= 6 && now - last >= 4 * 60 * 60 * 1000;
}

// The slice the model sees: recent + strong memories first, existing
// insights and the blacklist included so it does not repeat itself.
function selectReflectionSlice(brain, now = Date.now()) {
  const memories = nonInsightNeurons(brain)
    .slice()
    .sort((x, y) => {
      const score = (neuron) => neuron.strength + neuron.importance
        + (now - neuron.updatedAt < 21 * DAY_MS ? 0.5 : 0);
      return score(y) - score(x);
    })
    .slice(0, SLICE_LIMIT);
  return {
    memories,
    insights: brain.neurons.filter((neuron) => neuron.kind === 'insight'),
    blacklist: brain.meta?.insightBlacklist || []
  };
}

function buildReflectionMessages(slice) {
  const lines = slice.memories
    .map((neuron, index) => `${index + 1}. [${neuron.kind}] ${neuron.text}`)
    .join('\n');
  const known = slice.insights.map((neuron) => `- ${neuron.text}`).join('\n');
  const banned = slice.blacklist.slice(-12).map((text) => `- ${text}`).join('\n');
  return [
    {
      role: 'system',
      content: [
        '你是一只桌面宠物的记忆整理者。给你她记住的关于主人的事实碎片，请把碎片整合成更高层的“认识”，只输出 JSON，不要解释。',
        '格式：{"insights":[{"text":"他……","sources":[1,3],"confidence":0.85}]}',
        '规则：',
        '- 认识是跨多条记忆的归纳：状态、模式、偏好背后的原因、近况趋势。不要复述单条事实。',
        '- 每条认识至少引用 2 条来源记忆的编号，sources 只能用下面列表里的编号。',
        '- text 以“他”开头，一句完整的陈述，不超过 40 字，语气是观察而不是断言。',
        '- 不推断健康、财务、身份等敏感结论；证据不足宁可少给。',
        '- 已经形成的认识不要重复；被主人删掉的认识不要再生成。',
        `- 最多 ${MAX_INSIGHTS_PER_RUN} 条；没有值得整合的就输出 {"insights":[]}。`,
        known ? `已经形成的认识：\n${known}` : '',
        banned ? `被删掉、不要再生成的认识：\n${banned}` : ''
      ].filter(Boolean).join('\n')
    },
    {
      role: 'user',
      content: `记忆碎片：\n${lines}`
    }
  ];
}

// Validate the model's proposals. An insight without valid cited
// sources is a hallucination by definition here and is dropped.
function parseReflection(content, slice) {
  if (typeof content !== 'string') return [];
  const jsonText = content.replace(/```(?:json)?/gi, '').trim();
  let data;
  try {
    data = JSON.parse(jsonText);
  } catch {
    const match = jsonText.match(/\{[\s\S]*\}/);
    if (!match) return [];
    try {
      data = JSON.parse(match[0]);
    } catch {
      return [];
    }
  }
  const list = Array.isArray(data?.insights) ? data.insights : [];
  const existingTexts = [
    ...slice.insights.map((neuron) => neuron.text),
    ...slice.blacklist
  ];
  const accepted = [];
  for (const item of list) {
    const text = typeof item?.text === 'string' ? item.text.trim().slice(0, 60) : '';
    const confidence = Number(item?.confidence);
    const sources = Array.isArray(item?.sources)
      ? [...new Set(item.sources.map((value) => Math.floor(Number(value))))]
        .filter((index) => index >= 1 && index <= slice.memories.length)
        .map((index) => slice.memories[index - 1])
      : [];
    if (text.length < 6 || !Number.isFinite(confidence)) continue;
    if (confidence < INSIGHT_CONFIDENCE_THRESHOLD) continue;
    if (sources.length < 2) continue;
    if (isSensitive(text) || INSIGHT_SENSITIVE_RE.test(text)) continue;
    const duplicate = existingTexts.some(
      (known) => neuronMemory.similarity(text, known) >= 0.62
    ) || accepted.some((insight) => neuronMemory.similarity(text, insight.text) >= 0.62);
    if (duplicate) continue;
    accepted.push({ text, sources, confidence });
    if (accepted.length >= MAX_INSIGHTS_PER_RUN) break;
  }
  return accepted;
}

// Store accepted insights as neurons wired to their sources, and give
// the source memories a small consolidation boost.
function applyReflection(brain, insights, now = Date.now()) {
  let added = 0;
  for (const insight of insights) {
    const outcome = neuronMemory.addMemory(brain, insight.text, {
      now,
      kind: 'insight',
      source: 'reflection',
      strength: 0.62,
      importance: 0.8
    });
    if (!outcome.ok) continue;
    if (outcome.created) added += 1;
    for (const source of insight.sources) {
      neuronMemory.linkNeurons(brain, outcome.neuron.id, source.id, 0.7, now);
      source.strength = Math.min(1, source.strength + (1 - source.strength) * 0.08);
      source.lastDecayAt = now;
    }
  }
  brain.meta.lastReflectionAt = now;
  brain.meta.insightsTotal = (brain.meta.insightsTotal || 0) + added;
  return added;
}

module.exports = {
  REFLECTION_INTERVAL_MS,
  MIN_MEMORIES_TO_REFLECT,
  MAX_INSIGHTS_PER_RUN,
  INSIGHT_CONFIDENCE_THRESHOLD,
  shouldReflect,
  selectReflectionSlice,
  buildReflectionMessages,
  parseReflection,
  applyReflection
};
