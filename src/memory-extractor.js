'use strict';

// Balanced auto-extraction for neuron memory: casual chat can become
// long-term memory without the user saying "记住：", but only through
// three gates — a local pre-filter (most chatter never reaches the API),
// batching (one small Flash request for several messages), and a
// confidence threshold (only high-confidence facts are stored).
// Sensitive facts are never auto-extracted; they require an explicit
// "记住：" from the user.

const CONFIDENCE_THRESHOLD = 0.8;
const CORE_CONFIDENCE_THRESHOLD = 0.9;
const MAX_CANDIDATES_PER_BATCH = 3;
const ALLOWED_KINDS = new Set(['core', 'person', 'routine', 'preference', 'episode', 'fact']);

const SENSITIVE_RE = /密码|验证码|身份证|银行卡|信用卡|账号|账户|api\s*key|密钥|手机号|电话号码|住址|家庭地址|过敏|病史|诊断|工资|收入|存款|欠款|\d{11,}|\d{4}[\s-]\d{4}[\s-]\d{4}/i;
const COMMAND_RE = /^(记住|别忘了|打开|关闭|启动|播放|暂停|搜索|搜一下|查一下|提醒我|帮我|请帮|写一|翻译|总结|计算|几点|现在几点|今天星期|天气)/;
const HYPOTHETICAL_RE = /如果|假如|假设|要是|万一|希望|梦想|以后想|将来想|打算以后|开玩笑|逗你|比如说/;
const QUESTION_RE = /[吗呢？?]\s*$|什么|怎么|为什么|哪[个里]|多少|能不能|可以吗|是不是/;
// Signals that a message states something durable about the user.
const SIGNAL_RE = /我(叫|是|住|在|喜欢|讨厌|爱|习惯|每天|每周|每月|最近|正在|开始|刚|已经|打算|计划|养|有只|有条|不吃|不喝|戒|学|工作|上班|下班|健身|跑步|游泳|周末|平时|通常|一般)|我的(妈妈|爸爸|朋友|同事|老板|老师|猫|狗|生日|工作|家)|妈妈|爸爸|我妈|我爸|女朋友|男朋友|老婆|老公|最近在|正在学|开始学|上次|昨天去|去了|买了|搬到|换了工作|入职|离职|毕业/;

function isSensitive(text) {
  return SENSITIVE_RE.test(String(text || ''));
}

// Local gate: decides whether a user message is even worth sending to
// the extraction model. Deliberately conservative — a missed memory is
// cheap, an API call for "哈哈" is waste.
function shouldConsider(rawText) {
  const text = String(rawText || '').trim();
  // Short statements can still be durable facts （我不吃香菜 / 我叫小明）.
  if (text.length > 500) return false;
  if (text.length < 5 && !/^我叫/.test(text)) return false;
  if (isSensitive(text)) return false;
  if (COMMAND_RE.test(text)) return false;
  if (HYPOTHETICAL_RE.test(text)) return false;
  if (QUESTION_RE.test(text) && !/我(喜欢|讨厌|习惯|每天|每周)/.test(text)) return false;
  return SIGNAL_RE.test(text);
}

function buildExtractionMessages(userTexts, existingFacts = []) {
  const known = existingFacts.slice(0, 12).map((fact) => `- ${fact}`).join('\n');
  const lines = userTexts.map((text, index) => `${index + 1}. ${text}`).join('\n');
  return [
    {
      role: 'system',
      content: [
        '你负责从用户随口说的话里提取值得长期记住的事实，只输出 JSON，不要解释。',
        '格式：{"memories":[{"text":"我……","kind":"preference","confidence":0.9}]}',
        'kind 只能是 core（名字/生日）、person（家人朋友）、routine（作息习惯）、preference（喜好厌恶）、episode（值得记的经历）、fact（其他事实）。',
        '规则：',
        '- 只提取用户明确陈述的、关于用户本人的长期事实；问题、假设、玩笑、转述别人的事不要提取。',
        '- text 以“我”开头，是一句完整的陈述，不超过 40 字。',
        '- 密码、证件、财务、健康、联系方式等敏感信息一律不提取。',
        '- 已经知道的不要重复提取。没有值得记的就输出 {"memories":[]}。',
        '- 带具体时间的事件（下个月、明天、上周）用 episode，不要用 person/fact，这样过期后会自然变淡。',
        `- 最多 ${MAX_CANDIDATES_PER_BATCH} 条，confidence 表示你确信这是长期事实的程度。`,
        known ? `已经知道的：\n${known}` : ''
      ].filter(Boolean).join('\n')
    },
    {
      role: 'user',
      content: `用户最近说的话：\n${lines}`
    }
  ];
}

// Parse and validate the model's reply. Anything malformed, sensitive,
// low-confidence, or over-long is dropped — the balanced mode would
// rather forget than misremember.
function parseExtraction(content) {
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
  const list = Array.isArray(data?.memories) ? data.memories : [];
  const candidates = [];
  for (const item of list) {
    const text = typeof item?.text === 'string' ? item.text.trim().slice(0, 60) : '';
    const kind = ALLOWED_KINDS.has(item?.kind) ? item.kind : 'fact';
    const confidence = Number(item?.confidence);
    if (text.length < 4 || !Number.isFinite(confidence)) continue;
    if (isSensitive(text)) continue;
    const threshold = kind === 'core' ? CORE_CONFIDENCE_THRESHOLD : CONFIDENCE_THRESHOLD;
    if (confidence < threshold) continue;
    if (kind === 'core' && !/我叫|我的名字|生日/.test(text)) continue;
    candidates.push({ text, kind, confidence });
    if (candidates.length >= MAX_CANDIDATES_PER_BATCH) break;
  }
  return candidates;
}

module.exports = {
  CONFIDENCE_THRESHOLD,
  CORE_CONFIDENCE_THRESHOLD,
  MAX_CANDIDATES_PER_BATCH,
  isSensitive,
  shouldConsider,
  buildExtractionMessages,
  parseExtraction
};
