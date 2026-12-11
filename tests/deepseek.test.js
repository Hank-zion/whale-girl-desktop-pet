const test = require('node:test');
const assert = require('node:assert/strict');
const {
  API_URL,
  MODELS,
  normalizeMessages,
  requestDeepSeek,
  requestDeepSeekStream,
  friendlyError
} = require('../src/deepseek');

test('normalizeMessages trims content and rejects unsupported roles', () => {
  assert.deepEqual(normalizeMessages([{ role: 'user', content: '  你好  ' }]), [
    { role: 'user', content: '你好' }
  ]);
  assert.throws(() => normalizeMessages([{ role: 'tool', content: 'bad' }]), /不支持/);
});

test('requestDeepSeek calls the official chat completions endpoint', async () => {
  let captured;
  const fetchImpl = async (url, options) => {
    captured = { url, options };
    return new Response(JSON.stringify({
      model: 'deepseek-flash',
      choices: [{ message: { content: '你好，我是鲸小深。' } }]
    }), { status: 200, headers: { 'Content-Type': 'application/json' } });
  };

  const result = await requestDeepSeek({
    apiKey: 'test-secret-key',
    model: 'deepseek-flash',
    messages: [
      { role: 'system', content: '角色设定' },
      { role: 'user', content: '你好' }
    ],
    fetchImpl
  });

  assert.equal(captured.url, API_URL);
  assert.equal(captured.options.method, 'POST');
  assert.equal(captured.options.headers.Authorization, 'Bearer test-secret-key');
  const body = JSON.parse(captured.options.body);
  assert.equal(body.model, 'deepseek-flash');
  assert.equal(body.stream, false);
  assert.equal(body.messages.length, 2);
  assert.equal(result.content, '你好，我是鲸小深。');
});

test('requestDeepSeek rejects missing keys and unsupported models fall back safely', async () => {
  await assert.rejects(
    requestDeepSeek({ apiKey: '', messages: [], fetchImpl: async () => new Response('{}') }),
    (error) => error.code === 'NO_KEY'
  );

  let body;
  await requestDeepSeek({
    apiKey: 'test-secret-key',
    model: 'not-a-model',
    messages: [{ role: 'user', content: '测试' }],
    fetchImpl: async (_url, options) => {
      body = JSON.parse(options.body);
      return new Response(JSON.stringify({ choices: [{ message: { content: 'ok' } }] }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' }
      });
    }
  });
  assert.equal(body.model, MODELS[0]);
});

test('requestDeepSeekStream concatenates SSE tokens in order', async () => {
  const sse = [
    'data: {"model":"deepseek-flash","choices":[{"delta":{"content":"你好"}}]}\n\n',
    'data: {"choices":[{"delta":{"content":"，我是"}}]}\n\n',
    'data: {"choices":[{"delta":{"content":"鲸小深。"}}],"usage":{"total_tokens":9}}\n\n',
    'data: [DONE]\n\n'
  ];
  // Split one SSE line across two reads to exercise the line buffer.
  const chunks = [
    sse[0],
    sse[1].slice(0, 20),
    sse[1].slice(20) + sse[2],
    sse[3]
  ];
  const stream = new ReadableStream({
    start(controller) {
      for (const chunk of chunks) controller.enqueue(new TextEncoder().encode(chunk));
      controller.close();
    }
  });
  let body;
  const fetchImpl = async (_url, options) => {
    body = JSON.parse(options.body);
    return new Response(stream, { status: 200, headers: { 'Content-Type': 'text/event-stream' } });
  };
  const tokens = [];
  const result = await requestDeepSeekStream({
    apiKey: 'test-secret-key',
    model: 'deepseek-flash',
    messages: [{ role: 'user', content: '你好' }],
    onToken: (token) => tokens.push(token),
    fetchImpl
  });
  assert.equal(body.stream, true);
  assert.deepEqual(tokens, ['你好', '，我是', '鲸小深。']);
  assert.equal(result.model, 'deepseek-flash');
  assert.equal(result.usage.total_tokens, 9);
});

test('requestDeepSeekStream surfaces API errors and missing keys', async () => {
  await assert.rejects(
    requestDeepSeekStream({
      apiKey: 'test-secret-key',
      model: MODELS[0],
      messages: [{ role: 'user', content: '测试' }],
      fetchImpl: async () => new Response(JSON.stringify({ error: { message: 'invalid key' } }), {
        status: 401,
        headers: { 'Content-Type': 'application/json' }
      })
    }),
    (error) => error.status === 401
  );
  await assert.rejects(
    requestDeepSeekStream({ apiKey: '', messages: [], fetchImpl: async () => new Response('{}') }),
    (error) => error.code === 'NO_KEY'
  );
});

test('requestDeepSeek surfaces API errors without losing status', async () => {
  await assert.rejects(
    requestDeepSeek({
      apiKey: 'test-secret-key',
      model: MODELS[0],
      messages: [{ role: 'user', content: '测试' }],
      fetchImpl: async () => new Response(JSON.stringify({ error: { message: 'invalid key' } }), {
        status: 401,
        headers: { 'Content-Type': 'application/json' }
      })
    }),
    (error) => error.status === 401
  );
  assert.match(friendlyError({ status: 401 }), /API Key/);
  assert.match(friendlyError({ status: 402 }), /余额/);
  assert.match(friendlyError({ status: 429 }), /频繁/);
});
