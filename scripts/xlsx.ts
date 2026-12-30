/** Kleiner Excel-Schreiber ohne fremdes Paket: Text und Zahlen mit Format, Spaltenbreiten, verbundene Zellen, fixierter Kopf, Filter (A-139) */
import { deflateRawSync } from 'node:zlib';

export interface Style { bold?: boolean; size?: number; color?: string; fill?: string; align?: 'left' | 'center' | 'right'; middle?: boolean; wrap?: boolean; indent?: number; format?: string; /** Linie unten und dicke Linie links */ line?: boolean; edge?: boolean }
export interface Cell { v?: string | number | null; s?: Style }
export interface Sheet { name: string; rows: { cells: Cell[]; height?: number }[]; widths: number[]; merges?: string[]; /** Zelle, ab der gescrollt wird */ freeze?: string; filter?: string; landscape?: boolean }

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
/** 0 → A, 26 → AA */
export const col = (i: number): string => (i >= 26 ? col(Math.floor(i / 26) - 1) : '') + String.fromCharCode(65 + (i % 26));

const CRC = Uint32Array.from({ length: 256 }, (_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c >>> 0; });
const crc32 = (b: Buffer) => { let c = 0xffffffff; for (const x of b) c = CRC[(c ^ x) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
/** ZIP-Archiv mit festem Datum: gleicher Inhalt ergibt dieselbe Datei */
function zip(files: [string, string][]): Buffer {
  const parts: Buffer[] = [], dir: Buffer[] = [];
  let at = 0;
  for (const [name, text] of files) {
    const n = Buffer.from(name), raw = Buffer.from(text), data = deflateRawSync(raw), h = Buffer.alloc(26);
    h.writeUInt16LE(20, 0); h.writeUInt16LE(0x0800, 2); h.writeUInt16LE(8, 4); h.writeUInt16LE(0, 6); h.writeUInt16LE(0x21, 8);
    h.writeUInt32LE(crc32(raw), 10); h.writeUInt32LE(data.length, 14); h.writeUInt32LE(raw.length, 18); h.writeUInt16LE(n.length, 22);
    const local = Buffer.concat([Buffer.from('PK\x03\x04', 'latin1'), h, n, data]), tail = Buffer.alloc(14);
    tail.writeUInt32LE(at, 10);
    dir.push(Buffer.concat([Buffer.from('PK\x01\x02\x14\x00', 'latin1'), h, tail, n]));
    parts.push(local); at += local.length;
  }
  const d = Buffer.concat(dir), end = Buffer.alloc(18);
  end.writeUInt16LE(files.length, 4); end.writeUInt16LE(files.length, 6); end.writeUInt32LE(d.length, 8); end.writeUInt32LE(at, 12);
  return Buffer.concat([...parts, d, Buffer.from('PK\x05\x06', 'latin1'), end]);
}

export function xlsx(sheets: Sheet[]): Buffer {
  const fonts: string[] = ['<font><sz val="10"/><name val="Arial"/></font>'], fills = ['<fill><patternFill patternType="none"/></fill>', '<fill><patternFill patternType="gray125"/></fill>'];
  const borders = ['<border><left/><right/><top/><bottom/><diagonal/></border>'], formats: string[] = [], xfs = ['<xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/>'];
  const add = (list: string[], x: string) => { const i = list.indexOf(x); return i < 0 ? list.push(x) - 1 : i; };
  const known = new Map<string, number>();
  const style = (s: Style | undefined): number => {
    if (!s) return 0;
    const k = JSON.stringify(s), old = known.get(k);
    if (old !== undefined) return old;
    const font = add(fonts, `<font>${s.bold ? '<b/>' : ''}<sz val="${s.size ?? 10}"/>${s.color ? `<color rgb="FF${s.color}"/>` : ''}<name val="Arial"/></font>`);
    const fill = s.fill ? add(fills, `<fill><patternFill patternType="solid"><fgColor rgb="FF${s.fill}"/><bgColor indexed="64"/></patternFill></fill>`) : 0;
    const border = s.line || s.edge ? add(borders, `<border>${s.edge ? '<left style="medium"><color rgb="FF7F8FA6"/></left>' : '<left/>'}<right/><top/>${s.line ? '<bottom style="thin"><color rgb="FFC9D1DB"/></bottom>' : '<bottom/>'}<diagonal/></border>`) : 0;
    const fmt = s.format ? 164 + add(formats, s.format) : 0;
    const i = xfs.push(`<xf numFmtId="${fmt}" fontId="${font}" fillId="${fill}" borderId="${border}" xfId="0" applyNumberFormat="1" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="${s.align ?? 'left'}" vertical="${s.middle ? 'center' : 'top'}"${s.wrap ? ' wrapText="1"' : ''}${s.indent ? ` indent="${s.indent}"` : ''}/></xf>`) - 1;
    known.set(k, i);
    return i;
  };
  const X = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n', M = 'http://schemas.openxmlformats.org/spreadsheetml/2006/main', R = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships', P = 'http://schemas.openxmlformats.org/package/2006';
  const body = sheets.map((sh, n) => {
    const split = sh.freeze ? /^([A-Z]+)(\d+)$/.exec(sh.freeze)! : null, xs = split ? [...split[1]].reduce((t, c) => t * 26 + c.charCodeAt(0) - 64, 0) - 1 : 0, ys = split ? Number(split[2]) - 1 : 0;
    const pane = split ? `<pane${xs ? ` xSplit="${xs}"` : ''}${ys ? ` ySplit="${ys}"` : ''} topLeftCell="${sh.freeze}" activePane="${xs && ys ? 'bottomRight' : xs ? 'topRight' : 'bottomLeft'}" state="frozen"/>` : '';
    const rows = sh.rows.map((r, i) => `<row r="${i + 1}"${r.height ? ` ht="${r.height}" customHeight="1"` : ''}>${r.cells.map((c, j) => {
      const at = `r="${col(j)}${i + 1}" s="${style(c.s)}"`;
      return c.v === undefined || c.v === null || c.v === '' ? (c.s ? `<c ${at}/>` : '') : typeof c.v === 'number' ? `<c ${at}><v>${c.v}</v></c>` : `<c ${at} t="inlineStr"><is><t xml:space="preserve">${esc(c.v)}</t></is></c>`;
    }).join('')}</row>`).join('');
    return `${X}<worksheet xmlns="${M}"><sheetPr><pageSetUpPr fitToPage="1"/></sheetPr><sheetViews><sheetView showGridLines="0"${n ? '' : ' tabSelected="1"'} workbookViewId="0">${pane}</sheetView></sheetViews><cols>${sh.widths.map((w, i) => `<col min="${i + 1}" max="${i + 1}" width="${w}" customWidth="1"/>`).join('')}</cols><sheetData>${rows}</sheetData>${sh.filter ? `<autoFilter ref="${sh.filter}"/>` : ''}${sh.merges?.length ? `<mergeCells count="${sh.merges.length}">${sh.merges.map((m) => `<mergeCell ref="${m}"/>`).join('')}</mergeCells>` : ''}<pageMargins left="0.4" right="0.4" top="0.5" bottom="0.5" header="0.3" footer="0.3"/><pageSetup paperSize="9" orientation="${sh.landscape ? 'landscape' : 'portrait'}" fitToWidth="1" fitToHeight="0"/></worksheet>`;
  });
  const list = (tag: string, xs: string[]) => `<${tag} count="${xs.length}">${xs.join('')}</${tag}>`;
  return zip([
    ['[Content_Types].xml', `${X}<Types xmlns="${P}/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>${sheets.map((_, i) => `<Override PartName="/xl/worksheets/sheet${i + 1}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>`).join('')}</Types>`],
    ['_rels/.rels', `${X}<Relationships xmlns="${P}/relationships"><Relationship Id="rId1" Type="${R}/officeDocument" Target="xl/workbook.xml"/></Relationships>`],
    ['xl/workbook.xml', `${X}<workbook xmlns="${M}" xmlns:r="${R}"><sheets>${sheets.map((s, i) => `<sheet name="${esc(s.name)}" sheetId="${i + 1}" r:id="rId${i + 1}"/>`).join('')}</sheets></workbook>`],
    ['xl/_rels/workbook.xml.rels', `${X}<Relationships xmlns="${P}/relationships">${sheets.map((_, i) => `<Relationship Id="rId${i + 1}" Type="${R}/worksheet" Target="worksheets/sheet${i + 1}.xml"/>`).join('')}<Relationship Id="rId${sheets.length + 1}" Type="${R}/styles" Target="styles.xml"/></Relationships>`],
    ...body.map((b, i): [string, string] => [`xl/worksheets/sheet${i + 1}.xml`, b]),
    ['xl/styles.xml', `${X}<styleSheet xmlns="${M}">${formats.length ? `<numFmts count="${formats.length}">${formats.map((f, i) => `<numFmt numFmtId="${164 + i}" formatCode="${esc(f)}"/>`).join('')}</numFmts>` : ''}${list('fonts', fonts)}${list('fills', fills)}${list('borders', borders)}<cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>${list('cellXfs', xfs)}<cellStyles count="1"><cellStyle name="Standard" xfId="0" builtinId="0"/></cellStyles></styleSheet>`],
  ]);
}
