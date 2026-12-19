/* Tạo file .xlsx tối giản, không cần thư viện. rows: mảng các hàng; ô là chuỗi, số hoặc null. */
'use strict';
function makeXlsx(sheets) {
  const enc = new TextEncoder(), T = [...Array(256)].map((_, n) => { for (let k = 0; k < 8; k++) n = n & 1 ? 0xEDB88320 ^ (n >>> 1) : n >>> 1; return n >>> 0; });
  const crc = b => { let c = ~0; for (const x of b) c = T[(c ^ x) & 255] ^ (c >>> 8); return ~c >>> 0; };
  const x = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])).replace(/[\x00-\x08\x0b\x0c\x0e-\x1f]/g, '');
  const col = n => { let s = ''; for (n++; n; n = Math.floor((n - 1) / 26)) s = String.fromCharCode(65 + (n - 1) % 26) + s; return s; };
  const H = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>', M = 'http://schemas.openxmlformats.org/spreadsheetml/2006/main', R = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships', PR = 'http://schemas.openxmlformats.org/package/2006/relationships', CT = 'application/vnd.openxmlformats-officedocument.spreadsheetml.';
  const files = {
    '[Content_Types].xml': `${H}<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="${CT}sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="${CT}styles+xml"/>${sheets.map((_, i) => `<Override PartName="/xl/worksheets/sheet${i + 1}.xml" ContentType="${CT}worksheet+xml"/>`).join('')}</Types>`,
    '_rels/.rels': `${H}<Relationships xmlns="${PR}"><Relationship Id="rId1" Type="${R}/officeDocument" Target="xl/workbook.xml"/></Relationships>`,
    'xl/workbook.xml': `${H}<workbook xmlns="${M}" xmlns:r="${R}"><sheets>${sheets.map((s, i) => `<sheet name="${x(s.name)}" sheetId="${i + 1}" r:id="rId${i + 1}"/>`).join('')}</sheets></workbook>`,
    'xl/_rels/workbook.xml.rels': `${H}<Relationships xmlns="${PR}">${sheets.map((_, i) => `<Relationship Id="rId${i + 1}" Type="${R}/worksheet" Target="worksheets/sheet${i + 1}.xml"/>`).join('')}<Relationship Id="rId${sheets.length + 1}" Type="${R}/styles" Target="styles.xml"/></Relationships>`,
    'xl/styles.xml': `${H}<styleSheet xmlns="${M}"><numFmts count="1"><numFmt numFmtId="164" formatCode="#,##0.000"/></numFmts><fonts count="2"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="11"/><name val="Calibri"/></font></fonts><fills count="2"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill></fills><borders count="1"><border/></borders><cellStyleXfs count="1"><xf/></cellStyleXfs><cellXfs count="3"><xf xfId="0"/><xf xfId="0" fontId="1" applyFont="1"/><xf xfId="0" numFmtId="164" applyNumberFormat="1"/></cellXfs></styleSheet>`
  };
  sheets.forEach((s, i) => {
    const bold = new Set(s.bold || []);
    files[`xl/worksheets/sheet${i + 1}.xml`] = `${H}<worksheet xmlns="${M}"><cols>${(s.widths || [26]).map((w, k) => `<col min="${k + 1}" max="${k + 1}" width="${w}" customWidth="1"/>`).join('')}</cols><sheetData>${s.rows.map((r, j) => `<row r="${j + 1}">${r.map((v, k) => v == null || v === '' ? '' : typeof v === 'number' ? `<c r="${col(k)}${j + 1}" s="${Math.abs(v - Math.round(v)) < 1e-9 ? 0 : 2}"><v>${Math.round(v * 1e6) / 1e6}</v></c>` : `<c r="${col(k)}${j + 1}" t="inlineStr" s="${bold.has(j) ? 1 : 0}"><is><t xml:space="preserve">${x(v)}</t></is></c>`).join('')}</row>`).join('')}</sheetData></worksheet>`;
  });
  const out = [], dir = []; let off = 0;
  const u = (n, len) => [...Array(len)].map((_, i) => (n >>> (8 * i)) & 255);
  for (const name in files) {
    const b = enc.encode(files[name]), nm = enc.encode(name), c = crc(b);
    const common = [...u(20, 2), ...u(0x800, 2), ...u(0, 2), ...u(0, 2), ...u(0x21, 2), ...u(c, 4), ...u(b.length, 4), ...u(b.length, 4), ...u(nm.length, 2), ...u(0, 2)];
    const h = new Uint8Array([0x50, 0x4b, 3, 4, ...common]);
    out.push(h, nm, b); dir.push(new Uint8Array([0x50, 0x4b, 1, 2, ...u(20, 2), ...common, ...u(0, 2), ...u(0, 2), ...u(0, 2), ...u(0, 4), ...u(off, 4)]), nm);
    off += h.length + nm.length + b.length;
  }
  const size = dir.reduce((a, d) => a + d.length, 0), n = Object.keys(files).length;
  return new Blob([...out, ...dir, new Uint8Array([0x50, 0x4b, 5, 6, 0, 0, 0, 0, ...u(n, 2), ...u(n, 2), ...u(size, 4), ...u(off, 4), 0, 0])], { type: CT + 'sheet' });
}
function saveBlob(blob, name) {
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000);
}
