import { strFromU8, unzipSync } from 'fflate';
import samples from './widgetSamples.json';
import { sampleRows, sampleWorkbook } from './sampleWorkbook';

test('sample workbook uses literal text and includes each expected result and note', () => {
    const ids = ['150', '151', '18', '76', '208'];
    const files = unzipSync(sampleWorkbook(ids));
    const sheet = new DOMParser().parseFromString(strFromU8(files['xl/worksheets/sheet1.xml']), 'application/xml');
    const elements = (parent, name) => Array.from(parent.getElementsByTagNameNS('*', name));
    expect(elements(sheet, 'parsererror')).toHaveLength(0);
    expect(elements(sheet, 'f')).toHaveLength(0);
    expect(elements(sheet, 'pane')[0].getAttribute('state')).toBe('frozen');
    const rows = elements(sheet, 'row').slice(1).map(row =>
        elements(row, 'c').map(cell => {
            expect(cell.getAttribute('t')).toBe('inlineStr');
            return cell.textContent;
        }));
    expect(rows).toEqual(sampleRows(ids));
    expect(rows.some(row => row[2] === '007' && row[3] === 'Valid')).toBe(true);
    expect(rows.some(row => row[3] === 'Invalid')).toBe(true);
    expect(rows.some(row => row[4] === samples['18'].examples[0].note)).toBe(true);
    expect(rows.some(row => row[2] === samples['208'].valid[0])).toBe(true);
});
