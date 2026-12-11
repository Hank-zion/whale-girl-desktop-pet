const API_URL = 'https://api.deepseek.com/chat/completions';
const MODELS = ['deepseek-flash', 'deepseek-v4-pro'];

function normalizeMessages(messages) {
  if (!Array.isArray(messages)) {
    throw new Error('聊天消息格式不正确。');
  }

  return messages.slice(-16).map((message) => {
    if (!message || !['system', 'user', 'assistant'].includes(message.role)) {
      throw new Error('聊天消息中包含不支持的角色。');
    }
    const content = String(message.content || '').trim();
    if (!content) {
      throw new Error('聊天消息不能为空。');
    }
    return {
      role: message.role,
      content: content.slice(0, 16000)
    };
  });
}

async function requestDeepSeek({
  apiKey,
  model,
  messages,
  fetchImpl = globalThis.fetch,
  timeoutMs = 60000
}) {
  if (!apiKey || typeof apiKey !== 'string') {
    const error = new Error('尚未配置 DeepSeek API Key。');
    error.code = 'NO_KEY';
    throw error;
  }
  if (typeof fetchImpl !== 'function') {
    throw new Error('当前环境无法发起网络请求。');
  }

  const selectedModel = MODELS.includes(model) ? model : MODELS[0];
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetchImpl(API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`
      },
      body: JSON.stringify({
        model: selectedModel,
        messages: normalizeMessages(messages),
        stream: false,
        thinking: { type: 'disabled' }
      }),
      signal: controller.signal
    });

    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      const error = new Error(data?.error?.message || `DeepSeek 返回 HTTP ${response.status}。`);
      error.status = response.status;
      throw error;
    }

    const content = data?.choices?.[0]?.message?.content;
    if (!content || typeof content !== 'string') {
      throw new Error('DeepSeek 没有返回可显示的回答。');
    }

    return {
      content,
      model: data.model || selectedModel,
      usage: data.usage || null
    };
  } catch (error) {
    if (error.name === 'AbortError') {
      const timeoutError = new Error('等待 DeepSeek 回答超时，请检查网络后再试。');
      timeoutError.code = 'TIMEOUT';
      throw timeoutError;
    }
    throw error;
  } finally {
    clearTimeout(timer);
  }
}

async function requestDeepSeekMessage({
  apiKey,
  model,
  messages,
  tools,
  signal,
  fetchImpl = globalThis.fetch,
  timeoutMs = 60000
}) {
  if (!apiKey || typeof apiKey !== 'string') {
    const error = new Error('尚未配置 DeepSeek API Key。');
    error.code = 'NO_KEY';
    throw error;
  }
  if (typeof fetchImpl !== 'function') {
    throw new Error('当前环境无法发起网络请求。');
  }
  const selectedModel = MODELS.includes(model) ? model : MODELS[0];
  const controller = new AbortController();
  const abortFromCaller = () => controller.abort();
  signal?.addEventListener('abort', abortFromCaller, { once: true });
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const payload = {
      model: selectedModel,
      messages,
      stream: false,
      thinking: { type: 'disabled' }
    };
    if (Array.isArray(tools) && tools.length) {
      payload.tools = tools;
      payload.tool_choice = 'auto';
    }
    const response = await fetchImpl(API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`
      },
      body: JSON.stringify(payload),
      signal: controller.signal
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      const error = new Error(data?.error?.message || `DeepSeek 返回 HTTP ${response.status}。`);
      error.status = response.status;
      throw error;
    }
    const message = data?.choices?.[0]?.message;
    if (!message || typeof message !== 'object') {
      throw new Error('DeepSeek 没有返回消息。');
    }
    return { message, model: data.model || selectedModel, usage: data.usage || null };
  } catch (error) {
    if (controller.signal.aborted) {
      const aborted = new Error('已停止');
      aborted.code = 'ABORTED';
      throw aborted;
    }
    if (error.name === 'AbortError') {
      const timeoutError = new Error('等待 DeepSeek 回答超时，请检查网络后再试。');
      timeoutError.code = 'TIMEOUT';
      throw timeoutError;
    }
    throw error;
  } finally {
    clearTimeout(timer);
    signal?.removeEventListener('abort', abortFromCaller);
  }
}

async function requestDeepSeekStream({
  apiKey,
  model,
  messages,
  signal,
  onToken,
  fetchImpl = globalThis.fetch,
  timeoutMs = 60000
}) {
  if (!apiKey || typeof apiKey !== 'string') {
    const error = new Error('尚未配置 DeepSeek API Key。');
    error.code = 'NO_KEY';
    throw error;
  }
  if (typeof fetchImpl !== 'function') {
    throw new Error('当前环境无法发起网络请求。');
  }
  const selectedModel = MODELS.includes(model) ? model : MODELS[0];
  const controller = new AbortController();
  const abortFromCaller = () => controller.abort();
  signal?.addEventListener('abort', abortFromCaller, { once: true });
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const response = await fetchImpl(API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`
      },
      body: JSON.stringify({
        model: selectedModel,
        messages: normalizeMessages(messages),
        stream: true,
        thinking: { type: 'disabled' }
      }),
      signal: controller.signal
    });
    if (!response.ok) {
      const data = await response.json().catch(() => ({}));
      const error = new Error(data?.error?.message || `DeepSeek 返回 HTTP ${response.status}。`);
      error.status = response.status;
      throw error;
    }
    if (!response.body || typeof response.body.getReader !== 'function') {
      throw new Error('当前环境不支持流式读取。');
    }
    const reader = response.body.getReader();
    const decoder = new TextDecoder();
    let buffer = '';
    let usage = null;
    let modelName = selectedModel;
    const handleLine = (line) => {
      const value = line.trim();
      if (!value.startsWith('data:')) return;
      const data = value.slice(5).trim();
      if (!data || data === '[DONE]') return;
      let chunk;
      try {
        chunk = JSON.parse(data);
      } catch {
        return;
      }
      if (chunk.model) modelName = chunk.model;
      if (chunk.usage) usage = chunk.usage;
      const delta = chunk?.choices?.[0]?.delta?.content;
      if (typeof delta === 'string' && delta && typeof onToken === 'function') {
        onToken(delta);
      }
    };
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true });
      let index = buffer.indexOf('\n');
      while (index >= 0) {
        handleLine(buffer.slice(0, index));
        buffer = buffer.slice(index + 1);
        index = buffer.indexOf('\n');
      }
    }
    buffer += decoder.decode();
    if (buffer.trim()) handleLine(buffer);
    return { model: modelName, usage };
  } catch (error) {
    if (controller.signal.aborted) {
      const aborted = new Error('已停止');
      aborted.code = 'ABORTED';
      throw aborted;
    }
    if (error.name === 'AbortError') {
      const timeoutError = new Error('等待 DeepSeek 回答超时，请检查网络后再试。');
      timeoutError.code = 'TIMEOUT';
      throw timeoutError;
    }
    throw error;
  } finally {
    clearTimeout(timer);
    signal?.removeEventListener('abort', abortFromCaller);
  }
}

function friendlyError(error) {
  if (error?.code === 'NO_KEY') return error.message;
  if (error?.code === 'TIMEOUT') return error.message;
  if (error?.status === 401) return 'API Key 无效或已失效，请打开设置重新填写。';
  if (error?.status === 402) return 'DeepSeek 账户余额不足，请充值后再试。';
  if (error?.status === 429) return '请求有点频繁，请稍等片刻再试。';
  if (error?.status >= 500) return 'DeepSeek 服务暂时不可用，请稍后再试。';
  if (error?.status === 400) return `请求未被接受：${error.message}`;
  if (error?.message) return error.message;
  return '连接 DeepSeek 失败，请检查网络后再试。';
}

module.exports = {
  API_URL,
  MODELS,
  normalizeMessages,
  requestDeepSeek,
  requestDeepSeekStream,
  requestDeepSeekMessage,
  friendlyError
};
