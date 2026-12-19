import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import { Provider } from 'react-redux';
import App from '../../App';
import { store } from '../../store/root';
import samples from './widgetSamples.json';
import { searchWidgets, widgets, widgetPairs } from './widgetCatalogue';
import cases from '../../components/widgets/generatorCases.json';

const original = { fetch: global.fetch, gtag: window.gtag, scrollTo: window.scrollTo, path: window.location.pathname };

function open(id, data) {
    window.history.replaceState(null, '', '/widgets/' + id);
    window.gtag = jest.fn();
    window.scrollTo = jest.fn();
    global.fetch = jest.fn(async (url, options) => {
        const { batchId, requestItems } = JSON.parse(options.body);
        return {
            ok: true,
            json: async () => ({
                batchId, responseItems: [{ batchId, ...requestItems[0], data, success: true, messages: [] }],
            }),
        };
    });
    render(<Provider store={store}><App /></Provider>);
}

afterEach(() => {
    global.fetch = original.fetch;
    window.gtag = original.gtag;
    window.scrollTo = original.scrollTo;
    window.history.replaceState(null, '', original.path);
    localStorage.clear();
});

const click = name => fireEvent.click(screen.getByRole('button', { name }));
const change = (label, value) => fireEvent.change(screen.getByLabelText(label), { target: { value } });

function expectSingleRequest(id, payload) {
    expect(global.fetch).toHaveBeenCalledTimes(1);
    const [url, init] = global.fetch.mock.calls[0];
    expect(url).toMatch(/\/execute-batch$/);
    expect(JSON.parse(init.body).requestItems).toEqual([{ itemId: expect.any(String), widgetId: id, payload }]);
}

test('each generator offers negative cases and opens its paired validator', () => {
    const generators = widgets.filter(item => samples[item.id].examples);
    expect(Object.keys(cases).sort()).toEqual(generators.map(item => item.id).sort());
    for (const { id } of generators) {
        expect(cases[id].length).toBeGreaterThan(0);
        const other = widgetPairs.get(id);
        expect(samples[other.id].valid).toHaveLength(5);
        expect(widgetPairs.get(other.id).id).toBe(id);
    }
    expect(searchWidgets('NZ GST').some(item => item.id === '94')).toBe(true);
});

test('choosing a negative case waits for Generate and transfers both company identifiers', async () => {
    open('7', { abn: '53004085616', acn: '000000019', testCase: 'mismatch' });
    change('Test case', 'mismatch');
    expect(global.fetch).not.toHaveBeenCalled();
    click('Generate');
    expect(await screen.findByDisplayValue('53004085616')).toBeInTheDocument();
    click('Use in validator');
    expect(screen.getByLabelText('Company ABN')).toHaveValue('53004085616');
    expect(screen.getByLabelText('ACN')).toHaveValue('000000019');
    expectSingleRequest('7', { testCase: 'mismatch' });
});

test('BPAY keeps the selected rule during the transfer and defaults to valid output', async () => {
    open('80', { option: 'W17M971F1', value: '200705010000149', summary: 'Reference' });
    change('Check-digit rule', 'W17M971F1');
    change('Base reference (optional)', '2007050100001');
    click('Generate');
    expect(await screen.findByDisplayValue('200705010000149')).toBeInTheDocument();
    click('Use in validator');
    expect(screen.getByLabelText('Check-digit rule')).toHaveValue('W17M971F1');
    expect(screen.getByLabelText('Customer reference number')).toHaveValue('200705010000149');
    expectSingleRequest('80', { option: 'W17M971F1', input: '2007050100001' });
});

test('clicking a GST sample fills editable fields without calculating in the browser', async () => {
    open('95', { valid: true, summary: 'Server summary' });
    const sample = samples['95'].valid[0];
    click('Use ' + sample + ' in validator');
    const [basis, net, gst] = sample.split(' | ');
    expect(screen.getByLabelText('Basis')).toHaveValue(basis);
    expect(screen.getByLabelText('Net amount')).toHaveValue(net);
    expect(screen.getByLabelText('GST')).toHaveValue(gst);
    change('Gross amount', '99.45');
    expect(global.fetch).not.toHaveBeenCalled();
    click('Validate');
    expect(await screen.findByText('Server summary')).toBeInTheDocument();
    expectSingleRequest('95', { value: [basis, net, gst, '99.45'].join(' | ') });
});

test('an ABA sample preserves all 120 positions, including repeated spaces', async () => {
    open('76', { valid: true, summary: 'Verified line' });
    const sample = samples['76'].valid[0];
    expect(sample).toHaveLength(120);
    click('Use ' + sample.replace(/\s+/g, ' ') + ' in validator');
    expect(screen.getByLabelText('Direct Entry detail record')).toHaveValue(sample);
    click('Validate');
    expect(await screen.findByText('Verified line')).toBeInTheDocument();
    expectSingleRequest('76', { value: sample });
});
