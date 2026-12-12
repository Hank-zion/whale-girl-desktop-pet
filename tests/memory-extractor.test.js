const test = require('node:test');
const assert = require('node:assert/strict');
const {
  shouldConsider,
  buildExtractionMessages,
  parseExtraction,
  isSensitive
} = require('../src/memory-extractor');
const { createBrain, addMemory, publicState } = require('../src/neuron-memory');

test('local gate lets durable self-statements through', () => {
  assert.equal(shouldConsider('我最近在学游泳，每周去两次'), true);
  assert.equal(shouldConsider('我妈下个月来杭州住几天'), true);
  assert.equal(shouldConsider('我不吃香菜，闻到就难受'), true);
  assert.equal(shouldConsider('我每周三晚上健身'), true);
  assert.equal(shouldConsider('我不吃香菜'), true, 'short preferences still count');
  assert.equal(shouldConsider('我叫小明'), true);
});

test('local gate blocks chatter, commands, questions and hypotheticals', () => {
  assert.equal(shouldConsider('哈哈哈哈笑死我了'), false);
  assert.equal(shouldConsider('打开微信'), false);
  assert.equal(shouldConsider('记住：我喜欢咖啡'), false, 'explicit remember has its own path');
  assert.equal(shouldConsider('你觉得我应该学游泳吗'), false);
  assert.equal(shouldConsider('如果我有钱就去环游世界'), false);
  assert.equal(shouldConsider('帮我写一份周报'), false);
});

test('sensitive content never reaches extraction', () => {
  assert.equal(shouldConsider('我的银行卡密码是123456'), false);
  assert.equal(shouldConsider('我对花生过敏'), false, 'health facts need explicit remember');
  assert.equal(isSensitive('我的手机号是13800000000'), true);
});

test('extraction prompt carries user lines and known facts', () => {
  const messages = buildExtractionMessages(
    ['我最近在学游泳', '我妈下个月来杭州'],
    ['我每周三晚上健身']
  );
  assert.equal(messages[0].role, 'system');
  assert.match(messages[0].content, /只输出 JSON/);
  assert.match(messages[0].content, /我每周三晚上健身/);
  assert.match(messages[1].content, /学游泳/);
});

test('balanced parsing keeps only high-confidence safe candidates', () => {
  const content = JSON.stringify({
    memories: [
      { text: '我最近在学游泳', kind: 'episode', confidence: 0.92 },
      { text: '我可能喜欢爵士乐', kind: 'preference', confidence: 0.55 },
      { text: '我的银行卡密码是123456', kind: 'fact', confidence: 0.99 },
      { text: '我叫小明', kind: 'core', confidence: 0.85 },
      { text: '我生日是三月五号', kind: 'core', confidence: 0.95 }
    ]
  });
  const candidates = parseExtraction(content);
  assert.deepEqual(
    candidates.map((item) => item.text),
    ['我最近在学游泳', '我生日是三月五号'],
    'low confidence, sensitive, and under-threshold core are dropped'
  );
});

test('malformed model replies yield no candidates', () => {
  assert.deepEqual(parseExtraction('好的，我记住了'), []);
  assert.deepEqual(parseExtraction(''), []);
  assert.deepEqual(parseExtraction(null), []);
  const fenced = '```json\n{"memories":[{"text":"我喜欢喝手冲咖啡","kind":"preference","confidence":0.9}]}\n```';
  assert.equal(parseExtraction(fenced).length, 1);
});

test('auto memories start weaker and carry their source', () => {
  const brain = createBrain();
  const auto = addMemory(brain, '我最近在学游泳', { source: 'auto', strength: 0.5, kind: 'episode' });
  const manual = addMemory(brain, '我喜欢喝手冲咖啡', { source: 'manual' });
  assert.ok(auto.neuron.strength < manual.neuron.strength);
  const state = publicState(brain);
  assert.equal(state.stats.autoNeurons, 1);
  assert.equal(state.neurons.find((n) => n.text.includes('游泳')).source, 'auto');
  // Saying it explicitly later upgrades an auto memory to manual.
  const upgraded = addMemory(brain, '我最近在学游泳', { source: 'manual' });
  assert.equal(upgraded.merged, true);
  assert.equal(upgraded.neuron.source, 'manual');
});
