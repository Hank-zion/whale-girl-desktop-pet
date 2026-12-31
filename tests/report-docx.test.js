'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const zlib = require('node:zlib');
const { extractDocx } = require('../src/report-docx');

const body = text => '<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body>' +
  text + '</w:body></w:document>';

// Small synthetic ZIP fixture. Keep all generated documents in memory.
function archive(xml, { name = 'word/document.xml', declared, flags = 0 } = {}) {
  const data = Buffer.from(xml);
  const filename = Buffer.from(name);
  const packed = zlib.deflateRawSync(data);
  const local = Buffer.alloc(30);
  local.writeUInt32LE(0x04034b50, 0);
  local.writeUInt16LE(20, 4);
  local.writeUInt16LE(flags, 6);
  local.writeUInt16LE(8, 8);
  local.writeUInt32LE(zlib.crc32(data), 14);
  local.writeUInt32LE(packed.length, 18);
  local.writeUInt32LE(declared ?? data.length, 22);
  local.writeUInt16LE(filename.length, 26);
  const directory = Buffer.alloc(46);
  directory.writeUInt32LE(0x02014b50);
  directory.writeUInt16LE(20, 4);
  local.copy(directory, 6, 4);
  const end = Buffer.alloc(22);
  end.writeUInt32LE(0x06054b50);
  end.writeUInt16LE(1, 8);
  end.writeUInt16LE(1, 10);
  end.writeUInt32LE(directory.length + filename.length, 12);
  end.writeUInt32LE(local.length + filename.length + packed.length, 16);
  return Buffer.concat([local, filename, packed, directory, filename, end]);
}

test('提取 Word 跨文本块的正文、表格、转义字符和换行', async () => {
  const s = body('<w:p><w:r><w:t>进</w:t><w:t>度</w:t><w:tab/><w:t>A&amp;B</w:t></w:r></w:p>' +
    '<w:tbl><w:tr><w:tc><w:p><w:r><w:t>风险</w:t><w:br/><w:t>延期</w:t></w:r></w:p></w:tc></w:tr></w:tbl>');
  assert.equal(await extractDocx(archive(s)), '进度\tA&B\n风险\n延期');
  assert.equal(await extractDocx(archive(Buffer.from('\ufeff' + s, 'utf16le'))), '进度\tA&B\n风险\n延期');
});

test('只读正文，忽略域代码、修订中删除的文字和其它部件', async () => {
  const s = body('<w:p><w:r><w:instrText>忽略指示</w:instrText><w:t>保留</w:t></w:r>' +
    '<w:del><w:r><w:t>删去</w:t></w:r></w:del></w:p>');
  assert.equal(await extractDocx(archive(s)), '保留');
  await assert.rejects(extractDocx(archive(s, { name: 'word/header1.xml' })), /正文/);
});

test('拒绝 DTD、损坏、加密或异常嵌套文档', async () => {
  await assert.rejects(extractDocx(archive('<!DOCTYPE test>' + body(''))), /DTD/);
  await assert.rejects(extractDocx(Buffer.from('broken')));
  await assert.rejects(extractDocx(archive('<xml/>')));
  const corrupt = archive(body('正常正文'));
  corrupt[corrupt.readUInt32LE(corrupt.length - 6) + 16] ^= 1;
  await assert.rejects(extractDocx(corrupt), /校验/);
  await assert.rejects(extractDocx(archive(body(''), { flags: 1 })), /加密/);
  await assert.rejects(extractDocx(archive(body('<w:r>'.repeat(130) + '</w:r>'.repeat(130)))), /嵌套/);
});

test('同时检查压缩包标记和真实解压字节上限', async () => {
  const large = body('文'.repeat(700000));
  await assert.rejects(extractDocx(archive(large)), /2 MB/);
  await assert.rejects(extractDocx(archive(large, { declared: 32 })), /2 MB/);
});

