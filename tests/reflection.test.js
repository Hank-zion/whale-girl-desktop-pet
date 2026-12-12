const test = require('node:test');
const assert = require('node:assert/strict');
const {
  createBrain,
  normalizeBrain,
  serializeBrain,
  addMemory,
  removeNeuron,
  recall,
  publicState
} = require('../src/neuron-memory');
const {
  shouldReflect,
  selectReflectionSlice,
  buildReflectionMessages,
  parseReflection,
  applyReflection
} = require('../src/reflection');

const DAY = 24 * 60 * 60 * 1000;
const T0 = Date.UTC(2026, 0, 1);

const FACTS = [
  '我每周三晚上健身',
  '健身后喜欢喝蛋白粉',
  '我最近在学游泳',
  '我每周游泳两次',
  '我喜欢喝手冲咖啡',
  '我讨厌开会',
  '妈妈住在杭州',
  '我养了一只橘猫',
  '我周五要交周报',
  '我喜欢西湖'
];

function brainWith(texts = FACTS, now = T0) {
  const brain = createBrain();
  for (const text of texts) addMemory(brain, text, { now });
  return brain;
}

test('shouldReflect needs enough memories and respects the daily gate', () => {
  const small = brainWith(FACTS.slice(0, 5));
  assert.equal(shouldReflect(small, T0), false);
  assert.equal(shouldReflect(small, T0, { force: true }), false);

  const brain = brainWith();
  assert.equal(shouldReflect(brain, T0), true, 'never reflected yet');
  brain.meta.lastReflectionAt = T0;
  assert.equal(shouldReflect(brain, T0 + 2 * 60 * 60 * 1000), false, 'too soon');
  assert.equal(shouldReflect(brain, T0 + 21 * 60 * 60 * 1000), true, 'a day passed');
  assert.equal(shouldReflect(brain, T0 + 60 * 1000, { force: true }), true);
});

test('slice excludes insights and carries existing insights plus blacklist', () => {
  const brain = brainWith();
  addMemory(brain, '他很注重锻炼身体', { now: T0, kind: 'insight', source: 'reflection' });
  brain.meta.insightBlacklist = ['他是个工作狂'];
  const slice = selectReflectionSlice(brain, T0);
  assert.equal(slice.memories.length, FACTS.length);
  assert.ok(slice.memories.every((neuron) => neuron.kind !== 'insight'));
  assert.equal(slice.insights.length, 1);
  assert.deepEqual(slice.blacklist, ['他是个工作狂']);
  const messages = buildReflectionMessages(slice);
  assert.match(messages[0].content, /不要再生成/);
  assert.match(messages[1].content, /1\. \[/);
});

test('parseReflection drops uncited, low-confidence, sensitive and duplicate insights', () => {
  const brain = brainWith();
  const slice = selectReflectionSlice(brain, T0);
  const content = JSON.stringify({
    insights: [
      { text: '他把运动当成生活的一部分', sources: [1, 3], confidence: 0.88 },
      { text: '他可能有某种疾病', sources: [1, 2], confidence: 0.9 },
      { text: '没有来源的认识不算数', sources: [], confidence: 0.95 },
      { text: '只有一个来源也不行', sources: [1], confidence: 0.95 },
      { text: '置信度太低的猜测', sources: [1, 2], confidence: 0.5 },
      { text: '编号越界的引用', sources: [1, 999], confidence: 0.9 },
      { text: '他把运动当成生活的一部分', sources: [2, 4], confidence: 0.9 }
    ]
  });
  const accepted = parseReflection(content, slice);
  assert.equal(accepted.length, 1);
  assert.equal(accepted[0].text, '他把运动当成生活的一部分');
  assert.equal(accepted[0].sources.length, 2);
  assert.deepEqual(parseReflection('not json', slice), []);
});

test('applyReflection stores insights wired to sources and updates meta', () => {
  const brain = brainWith();
  const slice = selectReflectionSlice(brain, T0);
  const insights = parseReflection(JSON.stringify({
    insights: [{ text: '他把运动当成生活的一部分', sources: [1, 3], confidence: 0.88 }]
  }), slice);
  const added = applyReflection(brain, insights, T0 + DAY);
  assert.equal(added, 1);
  const insight = brain.neurons.find((neuron) => neuron.kind === 'insight');
  assert.ok(insight);
  assert.equal(insight.source, 'reflection');
  const links = brain.synapses.filter(
    (synapse) => synapse.a === insight.id || synapse.b === insight.id
  );
  assert.ok(links.length >= 2, 'insight should be wired to its sources');
  assert.equal(brain.meta.lastReflectionAt, T0 + DAY);
  assert.equal(brain.meta.insightsTotal, 1);
  const state = publicState(brain);
  assert.equal(state.stats.insightNeurons, 1);
});

test('deleting an insight blacklists it and reflection will not re-form it', () => {
  const brain = brainWith();
  const slice = selectReflectionSlice(brain, T0);
  const insights = parseReflection(JSON.stringify({
    insights: [{ text: '他把运动当成生活的一部分', sources: [1, 3], confidence: 0.88 }]
  }), slice);
  applyReflection(brain, insights, T0);
  const insight = brain.neurons.find((neuron) => neuron.kind === 'insight');
  removeNeuron(brain, insight.id);
  assert.deepEqual(brain.meta.insightBlacklist, ['他把运动当成生活的一部分']);

  const slice2 = selectReflectionSlice(brain, T0 + DAY);
  const again = parseReflection(JSON.stringify({
    insights: [{ text: '他把运动当成生活的一部分', sources: [1, 3], confidence: 0.92 }]
  }), slice2);
  assert.equal(again.length, 0);
});

test('insights survive serialization and surface in recall', () => {
  const brain = brainWith();
  const slice = selectReflectionSlice(brain, T0);
  const insights = parseReflection(JSON.stringify({
    insights: [{ text: '他把运动当成生活的一部分，健身游泳都坚持', sources: [1, 3], confidence: 0.88 }]
  }), slice);
  applyReflection(brain, insights, T0);
  const restored = normalizeBrain(serializeBrain(brain), T0 + DAY);
  const insight = restored.neurons.find((neuron) => neuron.kind === 'insight');
  assert.ok(insight, 'insight kind must survive normalize');
  assert.equal(insight.source, 'reflection');
  assert.equal(restored.meta.insightsTotal, 1);
  const results = recall(restored, '我健身的事你还记得吗', { now: T0 + DAY });
  assert.ok(results.some((item) => item.kind === 'insight'), 'insight should be recalled via its sources');
});
