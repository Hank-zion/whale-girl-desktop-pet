const test = require('node:test');
const assert = require('node:assert/strict');
const {
  createBrain,
  normalizeBrain,
  serializeBrain,
  addMemory,
  removeNeuron,
  recall,
  coreMemories,
  applyDecay,
  publicState
} = require('../src/neuron-memory');

const DAY = 24 * 60 * 60 * 1000;
const T0 = Date.UTC(2026, 0, 1);

function brainWith(texts, now = T0) {
  const brain = createBrain();
  for (const text of texts) addMemory(brain, text, { now });
  return brain;
}

test('migrates the old flat facts list into linked neurons', () => {
  const brain = normalizeBrain(
    { facts: ['我每周三晚上健身', '健身后喜欢喝蛋白粉', '我叫小明'] },
    T0
  );
  assert.equal(brain.neurons.length, 3);
  assert.ok(brain.synapses.length >= 1, 'related facts should be linked');
  assert.equal(coreMemories(brain)[0].text, '我叫小明');
  const saved = serializeBrain(brain);
  assert.equal(saved.version, 2);
  assert.equal(saved.facts.length, 3, 'flat mirror kept for older builds');
});

test('recall wakes relevant memories, not the whole list', () => {
  const brain = brainWith([
    '我每周三晚上健身',
    '健身后喜欢喝蛋白粉',
    '我喜欢喝手冲咖啡',
    '妈妈住在杭州',
    '我讨厌香菜'
  ]);
  const hits = recall(brain, '今晚健身完吃点什么好', { now: T0 + DAY });
  const texts = hits.map((hit) => hit.text);
  assert.ok(texts.slice(0, 2).includes('我每周三晚上健身'));
  assert.ok(!texts.includes('妈妈住在杭州'));
  // Asking what to eat may legitimately wake a food dislike （香菜）;
  // it just must not outrank the gym memories.
  assert.ok(texts.indexOf('我讨厌香菜') > 1);
});

test('activation spreads along synapses to associated memories', () => {
  const brain = brainWith(['我每周三晚上健身', '健身后喜欢喝蛋白粉']);
  // 蛋白粉 is only mentioned via the second memory; asking about it should
  // also wake the gym routine through the synapse between them.
  const hits = recall(brain, '蛋白粉快喝完了', { now: T0 + DAY });
  const texts = hits.map((hit) => hit.text);
  assert.equal(texts[0], '健身后喜欢喝蛋白粉');
  assert.ok(texts.includes('我每周三晚上健身'), 'associated memory should surface');
});

test('memories recalled together grow a stronger synapse', () => {
  const brain = brainWith(['我喜欢去西湖跑步', '跑步时听周杰伦的歌']);
  const before = brain.synapses[0]?.weight || 0;
  recall(brain, '去西湖跑步听什么歌', { now: T0 + DAY });
  recall(brain, '西湖跑步听歌', { now: T0 + 2 * DAY });
  const after = brain.synapses[0]?.weight || 0;
  assert.ok(after > before, `synapse should strengthen (${before} -> ${after})`);
});

test('repeating a memory reinforces it instead of duplicating', () => {
  const brain = brainWith(['我喜欢喝咖啡']);
  const strengthBefore = brain.neurons[0].strength;
  const result = addMemory(brain, '我喜欢喝咖啡', { now: T0 + DAY });
  assert.equal(result.merged, true);
  assert.equal(brain.neurons.length, 1);
  assert.ok(brain.neurons[0].strength > strengthBefore);
});

test('a contradiction inhibits the old memory instead of merging', () => {
  const brain = brainWith(['我喜欢喝咖啡']);
  const oldStrength = brain.neurons[0].strength;
  const result = addMemory(brain, '我不喜欢喝咖啡了', { now: T0 + DAY });
  assert.equal(result.created, true);
  assert.equal(brain.neurons.length, 2);
  assert.ok(brain.neurons[0].strength < oldStrength, 'old memory weakened');
  assert.ok(brain.synapses.some((synapse) => synapse.weight < 0), 'inhibitory synapse');
  const hits = recall(brain, '要不要喝咖啡', { now: T0 + 2 * DAY });
  assert.equal(hits[0].text, '我不喜欢喝咖啡了', 'newer truth wins recall');
});

test('unused memories fade but core memories keep a floor', () => {
  const brain = brainWith(['我叫小明', '上次去了趟大理看洱海']);
  applyDecay(brain, T0 + 180 * DAY);
  const core = brain.neurons.find((neuron) => neuron.kind === 'core');
  const episode = brain.neurons.find((neuron) => neuron.kind === 'episode');
  assert.ok(core.strength >= 0.4);
  assert.ok(episode.strength < 0.2, 'episodes fade fastest');
  assert.equal(brain.neurons.length, 2, 'fading never silently deletes');
});

test('category questions wake that kind of memory', () => {
  const brain = brainWith(['我喜欢喝手冲咖啡', '妈妈住在杭州']);
  const hits = recall(brain, '我喜欢什么', { now: T0 + DAY });
  assert.equal(hits[0].text, '我喜欢喝手冲咖啡');
});

test('facts about other people are not core memories', () => {
  const brain = brainWith(['我叫小明', '妈妈住在杭州', '妈妈生日是三月五号']);
  assert.deepEqual(coreMemories(brain).map((item) => item.text), ['我叫小明']);
});

test('drink and food questions wake matching preferences', () => {
  const brain = brainWith(['我喜欢喝手冲咖啡', '妈妈住在杭州']);
  const hits = recall(brain, '周末想喝点什么', { now: T0 + DAY });
  assert.equal(hits[0].text, '我喜欢喝手冲咖啡');
});

test('removing a neuron removes its synapses', () => {
  const brain = brainWith(['我每周三晚上健身', '健身后喜欢喝蛋白粉']);
  assert.ok(brain.synapses.length >= 1);
  assert.equal(removeNeuron(brain, '我每周三晚上健身'), true);
  assert.equal(brain.neurons.length, 1);
  assert.equal(brain.synapses.length, 0);
});

test('public state exposes strength and connection counts for the UI', () => {
  const brain = brainWith(['我每周三晚上健身', '健身后喜欢喝蛋白粉']);
  const state = publicState(brain);
  assert.equal(state.stats.neurons, 2);
  assert.ok(state.stats.synapses >= 1);
  assert.ok(state.neurons.every((neuron) => neuron.connections >= 1));
  assert.ok(state.neurons.every((neuron) => neuron.strength > 0));
});
