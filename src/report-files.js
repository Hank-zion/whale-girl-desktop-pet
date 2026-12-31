'use strict';

const fs = require('node:fs');
const path = require('node:path');
const { TextDecoder } = require('node:util');
const MAX_BYTES = 100 * 1024;

function allowedName(name) {
  return typeof name === 'string' && !name.startsWith('~$') &&
    !/[\\/:*?"<>|\x00-\x1f\u202a-\u202e\u2066-\u2069]/u.test(name) &&
    !/^(?:con|prn|aux|nul|com[1-9]|lpt[1-9])\s*\./i.test(name) &&
    /\.(?:md|txt|docx)$/i.test(name);
}

function directory(root) {
  if (typeof root !== 'string' || !path.isAbsolute(root)) return null;
  const dir = path.resolve(root);
  const stat = fs.lstatSync(dir);
  return stat.isDirectory() && !stat.isSymbolicLink() ? dir : null;
}

function limit(name) {
  return /\.docx$/i.test(name) ? 4 * 1024 * 1024 : MAX_BYTES;
}

function ordinary(stat, name) {
  return stat.isFile() && !stat.isSymbolicLink() && stat.nlink === 1 && stat.size <= limit(name);
}

// Mutate calendar dates in local time, so a week starts on Monday even across DST.
function range(day, now) {
  const start = new Date(now);
  start.setHours(0, 0, 0, 0);
  const end = new Date(start);
  end.setDate(end.getDate() + 1);
  switch (day) {
    case 'today': break;
    case 'yesterday': end.setTime(+start); start.setDate(start.getDate() - 1); break;
    case 'week':
    case 'last_week':
      start.setDate(start.getDate() - (start.getDay() + 6) % 7);
      if (day === 'last_week') { end.setTime(+start); start.setDate(start.getDate() - 7); }
      break;
    case 'month':
    case 'last_month':
      start.setDate(1);
      if (day === 'last_month') { end.setTime(+start); start.setMonth(start.getMonth() - 1); }
      break;
    case 'recent': start.setDate(start.getDate() - 6); break;
    case '': return [-Infinity, Infinity];
    default: return null;
  }
  return [+start, +end];
}

function fold(s) {
  return s.normalize('NFKC').toLowerCase().replace(/\s+/g, ' ').trim();
}

function findReports(root, { query = '', day = '' } = {}, now = Date.now(), max = 8) {
  const period = range(day, now);
  if (typeof query !== 'string' || !period || !Number.isFinite(new Date(now).getTime())) {
    return { ok: false, error: '请告诉我文件名关键词和日期。' };
  }
  try {
    const dir = directory(root);
    if (!dir) return { ok: false, error: '请选择可读取的本地文件夹。' };
    const key = fold(query);
    const files = [];
    let inspected = 0;
    let partial = false;
    for (const name of fs.readdirSync(dir)) {
      if (!allowedName(name) || !fold(name).includes(key)) continue;
      if (++inspected > 1000) { partial = true; break; }
      let stat;
      try { stat = fs.lstatSync(path.join(dir, name)); }
      catch { partial = true; continue; }
      if (!ordinary(stat, name)) continue;
      const { mtimeMs, size } = stat;
      if (mtimeMs < period[0] || mtimeMs >= period[1]) continue;
      files.push({ name, mtimeMs, size });
    }
    files.sort((a, b) => b.mtimeMs - a.mtimeMs || a.name.localeCompare(b.name, 'zh-CN'));
    const result = { ok: true, files: files.slice(0, max) };
    if (partial) result.partial = true;
    return result;
  } catch {
    return { ok: false, error: '无法读取这个文件夹。' };
  }
}

function readReport(root, selection) {
  if (!allowedName(selection?.name) || !Number.isFinite(selection.mtimeMs) ||
      !Number.isSafeInteger(selection.size) || selection.size < 0 || selection.size > limit(selection.name)) {
    return { ok: false, error: '支持 100 KB 以内的 TXT、MD 和 4 MB 以内的 DOCX 文件。' };
  }
  const { name, mtimeMs, size } = selection;
  const changed = { ok: false, error: '文件有变动或已不可用，请重新查找。' };
  let fd;
  try {
    const dir = directory(root);
    if (!dir) return changed;
    const file = path.join(dir, name);
    const first = fs.lstatSync(file);
    if (!ordinary(first, name) || first.mtimeMs !== mtimeMs || first.size !== size) return changed;

    // Check the opened handle, not just the path. Windows lacks O_NOFOLLOW.
    const same = stat => ordinary(stat, name) && first.dev === stat.dev && first.ino === stat.ino &&
      first.ctimeMs === stat.ctimeMs && stat.mtimeMs === mtimeMs && stat.size === size;
    fd = fs.openSync(file, fs.constants.O_RDONLY | (fs.constants.O_NOFOLLOW || 0));
    if (!same(fs.fstatSync(fd)) || !same(fs.lstatSync(file))) return changed;
    const bytes = Buffer.alloc(size);
    let offset = 0;
    while (offset < size) {
      const n = fs.readSync(fd, bytes, offset, size - offset, offset);
      if (!n) return changed;
      offset += n;
    }
    if (!same(fs.fstatSync(fd)) || !same(fs.lstatSync(file))) return changed;
    if (/\.docx$/i.test(name)) return { ok: true, name, bytes };
    if (bytes.includes(0)) return { ok: false, error: '文件不是纯文本，请提供 UTF-8 文本。' };
    const content = new TextDecoder('utf-8', { fatal: true }).decode(bytes);
    return { ok: true, name, content };
  } catch (error) {
    if (error.code === 'ERR_ENCODING_INVALID_ENCODED_DATA') {
      return { ok: false, error: '无法按 UTF-8 读取，请先转换文件编码。' };
    }
    return changed;
  } finally {
    if (fd !== undefined) fs.closeSync(fd);
  }
}

async function readDocument(root, selection) {
  const result = readReport(root, selection);
  if (!result.ok || !result.bytes) return result;
  try {
    const { extractDocx } = require('./report-docx');
    return { ok: true, name: result.name, content: await extractDocx(result.bytes) };
  } catch {
    return { ok: false, error: '无法读取这份 Word 正文，请检查文件是否损坏、加密或过大。' };
  }
}

module.exports = { findReports, readReport, readDocument, fold };
