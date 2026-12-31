'use strict';

const { randomUUID } = require('node:crypto');
const { findReports, readDocument, fold } = require('./report-files');

const MAX_RESULTS = 8;
const BODY_BUDGET = 32 * 1024 * 1024;

function hitContext(raw, term) {
  const text = raw.normalize('NFKC').replace(/[\s\x00-\x1f\u202a-\u202e\u2066-\u2069]+/gu, ' ').trim();
  const index = text.toLowerCase().indexOf(term);
  if (index < 0) return '';
  const left = Math.max(0, index - 16);
  const right = Math.min(text.length, index + term.length + 26);
  return (left ? '…' : '') + text.slice(left, right) + (right < text.length ? '…' : '');
}

async function searchDocuments(root, { query = '', day = '', contains = '' }, now = Date.now()) {
  if (![query, contains].every(x => typeof x === 'string' && x.length <= 80 && !/[\x00-\x1f]/u.test(x)) ||
      (!query.trim() && !contains.trim() && !day)) {
    return { ok: false, error: '请告诉我文件名、修改时间或正文里的关键词。' };
  }
  const key = fold(query);
  const term = fold(contains);
  // Prefer a title hit. Only scan the body on a miss or an explicit content clue.
  const candidates = findReports(root, { day }, now, 1000);
  if (!candidates.ok) return candidates;
  const names = candidates.files.filter(file => fold(file.name).includes(key));
  if (!term && (names.length || !key)) return { ...candidates, files: names.slice(0, MAX_RESULTS) };
  const list = term && names.length ? names : candidates.files;
  const files = [];
  let bytes = 0;
  let count = 0;
  let partial = Boolean(candidates.partial);
  for (const file of list) {
    if (files.length === MAX_RESULTS) break;
    if (++count > 80 || bytes + file.size > BODY_BUDGET) { partial = true; break; }
    bytes += file.size;
    if (count % 4 === 0) await new Promise(resolve => setImmediate(resolve));
    const doc = await readDocument(root, file);
    if (!doc.ok) { partial = true; continue; }
    if (term && key && !names.length && !fold(doc.content).includes(key)) continue;
    const excerpt = hitContext(doc.content, term || key);
    if (excerpt) files.push({ ...file, excerpt });
  }
  return { ok: true, files, partial };
}

// Keep the chosen path and the authoritative file metadata in the main process.
// A renderer may refer only to a hit from the current short-lived search.
function createReportSearch({ defaultRoot, pickFolder, now = Date.now }) {
  let current;
  function active(scope) {
    return current && current.scope === scope && now() < current.until;
  }
  async function find(args = {}) {
    if (!args || typeof args !== 'object') return { ok: false, error: '请重新描述要查找的资料。' };
    let root;
    if (args.pick === true) {
      root = await pickFolder();
      if (!root) return { ok: false, error: '已取消选文件夹，没有查找或设置提醒。' };
    } else if (args.scope !== undefined) {
      if (!active(args.scope)) return { ok: false, error: '上次查找已过期，请重新查找。' };
      root = current.root;
    } else {
      root = defaultRoot();
    }
    const result = await searchDocuments(root, args, now());
    if (!result.ok) return result;
    const scope = randomUUID();
    current = { scope, root, until: now() + 120000, files: result.files };
    return { ...result, scope, files: result.files.map((file, index) => ({ ...file, index, scope })) };
  }
  function resolve(ref) {
    if (!active(ref?.scope) || !Number.isInteger(ref.index)) return null;
    const file = current.files[ref.index];
    if (!file || file.name !== ref.name || file.size !== ref.size || file.mtimeMs !== ref.mtimeMs) return null;
    return { root: current.root, file };
  }
  return { find, resolve };
}

module.exports = { createReportSearch, searchDocuments };
