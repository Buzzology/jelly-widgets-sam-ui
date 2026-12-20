import { strToU8, zipSync } from 'fflate';
import { EnumWidgetId } from '../../@types/Widget';
import samples from './widgetSamples.json';

export type Sample = string | { value: string; note: string };

export function sampleValue(sample: Sample) {
    return typeof sample === 'string' ? sample : sample.value;
}

// Keep one spreadsheet cell per record, including two-line MRZ examples.
export function copyRows(list: Sample[]) {
    return list.map(sample => {
        const text = sampleValue(sample);
        return /[\n\r\t"]/.test(text) ? '"' + text.replace(/"/g, '""') + '"' : text;
    }).join('\n');
}

export function sampleRows(ids: EnumWidgetId[]) {
    const rows: string[][] = [];
    for (const id of ids) {
        const page = samples[id];
        const add = (list: Sample[], source: string, expected: string) => {
            for (const sample of list) {
                rows.push([page.label, source, sampleValue(sample), expected, typeof sample === 'string' ? '' : sample.note, id]);
            }
        };
        if ('examples' in page) {
            add(page.examples, 'Generator', 'Valid');
        } else {
            add(page.valid, 'Validator', 'Valid');
            add(page.invalid, 'Validator', 'Invalid');
        }
    }
    return rows;
}

const xml = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>';
const sheetNS = 'http://schemas.openxmlformats.org/spreadsheetml/2006/main';
const relNS = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships';
const packageNS = 'http://schemas.openxmlformats.org/package/2006/relationships';
const types = 'application/vnd.openxmlformats-officedocument.spreadsheetml.';

function escapeText(text: string) {
    return text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

// All values are inline strings, never formulas or numbers. Preserve exact field padding.
export function sampleWorkbook(ids: EnumWidgetId[]) {
    const rows = [['Widget', 'Source', 'Sample', 'Expected result', 'Note', 'Widget ID'], ...sampleRows(ids)];
    const data = rows.map((row, i) => {
        const cells = row.map((text, j) => {
            const style = i === 0 ? 1 : j === 2 ? 2 : 0;
            return '<c r="' + 'ABCDEF'[j] + (i + 1) + '" s="' + style + '" t="inlineStr"><is><t xml:space="preserve">' +
                escapeText(text) + '</t></is></c>';
        });
        const height = row[2].includes('\n') || row[2].length > 60 ? 42 : 22;
        return '<row r="' + (i + 1) + '" ht="' + height + '" customHeight="1">' + cells.join('') + '</row>';
    });
    const cols = [46, 16, 76, 22, 32, 16].map((width, i) =>
        '<col min="' + (i + 1) + '" max="' + (i + 1) + '" width="' + width + '" customWidth="1"/>');
    const part = (content: string) => strToU8(xml + content);
    return zipSync({
        '[Content_Types].xml': part(`<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
            <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
            <Default Extension="xml" ContentType="application/xml"/>
            <Override PartName="/xl/workbook.xml" ContentType="${types}sheet.main+xml"/>
            <Override PartName="/xl/worksheets/sheet1.xml" ContentType="${types}worksheet+xml"/>
            <Override PartName="/xl/styles.xml" ContentType="${types}styles+xml"/>
        </Types>`),
        '_rels/.rels': part(`<Relationships xmlns="${packageNS}">
            <Relationship Id="rId1" Type="${relNS}/officeDocument" Target="xl/workbook.xml"/>
        </Relationships>`),
        'xl/workbook.xml': part(`<workbook xmlns="${sheetNS}" xmlns:r="${relNS}">
            <sheets><sheet name="Test cases" sheetId="1" r:id="rId1"/></sheets>
        </workbook>`),
        'xl/_rels/workbook.xml.rels': part(`<Relationships xmlns="${packageNS}">
            <Relationship Id="rId1" Type="${relNS}/worksheet" Target="worksheets/sheet1.xml"/>
            <Relationship Id="rId2" Type="${relNS}/styles" Target="styles.xml"/>
        </Relationships>`),
        'xl/styles.xml': part(`<styleSheet xmlns="${sheetNS}">
            <fonts count="3"><font><sz val="11"/><name val="Calibri"/></font>
                <font><b/><color rgb="FFFFFFFF"/><sz val="11"/><name val="Calibri"/></font>
                <font><sz val="10"/><name val="Consolas"/></font></fonts>
            <fills count="3"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill>
                <fill><patternFill patternType="solid"><fgColor rgb="FF03658C"/></patternFill></fill></fills>
            <borders count="1"><border/></borders>
            <cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>
            <cellXfs count="3">
                <xf xfId="0" applyAlignment="1"><alignment vertical="center" wrapText="1"/></xf>
                <xf xfId="0" fontId="1" fillId="2" applyFont="1" applyFill="1" applyAlignment="1"><alignment vertical="center"/></xf>
                <xf xfId="0" fontId="2" numFmtId="49" applyFont="1" applyNumberFormat="1" applyAlignment="1"><alignment vertical="center" wrapText="1"/></xf>
            </cellXfs>
            <cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles>
        </styleSheet>`),
        'xl/worksheets/sheet1.xml': part(`<worksheet xmlns="${sheetNS}">
            <sheetViews><sheetView workbookViewId="0"><pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews>
            <cols>${cols.join('')}</cols><sheetData>${data.join('')}</sheetData>
            <autoFilter ref="A1:F${rows.length}"/>
        </worksheet>`),
    });
}
