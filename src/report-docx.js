'use strict';

const unzipper = require('unzipper');
const sax = require('sax');
const { crc32 } = require('node:zlib');
const { TextDecoder } = require('node:util');

const MAX_XML = 2 * 1024 * 1024;
const WORD = new Set([
  'http://schemas.openxmlformats.org/wordprocessingml/2006/main',
  'http://purl.oclc.org/ooxml/wordprocessingml/main'
]);

function documentText(bytes) {
  const encoding = bytes[0] === 0xff && bytes[1] === 0xfe ? 'utf-16le'
    : bytes[0] === 0xfe && bytes[1] === 0xff ? 'utf-16be' : 'utf-8';
  const xml = new TextDecoder(encoding, { fatal: true }).decode(bytes);
  if (/<!DOCTYPE|<!ENTITY/i.test(xml)) throw Error('不支持带 DTD 的文档。');

  // Extract visible text only. Never interpret fields, links or related parts.
  const parser = sax.parser(true, { xmlns: true, strictEntities: true });
  const stack = [];
  const parts = [];
  let body = false;
  let skipped = 0;
  parser.onopentag = tag => {
    if (stack.length >= 128) throw Error('文档嵌套过深。');
    const key = WORD.has(tag.uri) ? tag.local : '';
    if (!stack.length && key !== 'document') throw Error('Word 文档根节点无效。');
    if (stack.length === 1 && key === 'body') body = true;
    stack.push(key);
    if (skipped || ['del', 'moveFrom', 'instrText', 'delInstrText'].includes(key)) skipped++;
    else if (stack[1] === 'body') {
      if (key === 'tab') parts.push('\t');
      if (key === 'br' || key === 'cr') parts.push('\n');
    }
  };
  parser.ontext = parser.oncdata = text => {
    if (!skipped && stack[1] === 'body' && stack.at(-1) === 't') parts.push(text);
  };
  parser.onclosetag = () => {
    const key = stack.pop();
    if (skipped) skipped--;
    else if (key === 'p' && stack[1] === 'body') parts.push('\n');
  };
  parser.write(xml).close();
  if (!body) throw Error('未找到 Word 正文。');
  return parts.join('').trim();
}

async function extractDocx(buffer) {
  if (!Buffer.isBuffer(buffer) || buffer.length > 4 * 1024 * 1024) throw Error('Word 文件无效或超过 4 MB。');
  const archive = await unzipper.Open.buffer(buffer);
  const files = archive.files.filter(entry => entry.path === 'word/document.xml');
  if (files.length !== 1) throw Error('缺少唯一的 Word 正文。');
  const entry = files[0];
  if ((entry.flags & 1) || ![0, 8].includes(entry.compressionMethod)) throw Error('不支持加密或特殊压缩的文档。');
  if (entry.uncompressedSize > MAX_XML) throw Error('解压后的正文 XML 超过 2 MB。');

  const chunks = [];
  let size = 0;
  for await (const chunk of entry.stream()) {
    size += chunk.length;
    if (size > MAX_XML) throw Error('解压后的正文 XML 超过 2 MB。');
    chunks.push(chunk);
  }
  if (size !== entry.uncompressedSize) throw Error('Word 正文长度不符。');
  const bytes = Buffer.concat(chunks, size);
  if (crc32 && crc32(bytes) !== entry.crc32) throw Error('Word 正文校验失败。');
  return documentText(bytes);
}

module.exports = { extractDocx };

