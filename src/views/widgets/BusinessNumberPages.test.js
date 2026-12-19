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

test('Australian licence and card stay separate when copied and transferred', async () => {
    const value = 'QLD | 012345678 | ABC0000123';
    open('163', { value });
    change('State or territory', 'QLD');
    click('Generate');
    expect(await screen.findByDisplayValue(value)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Copy licence' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Copy card' })).toBeInTheDocument();
    click('Use in validator');
    expect(screen.getByLabelText('State or territory')).toHaveValue('QLD');
    expect(screen.getByLabelText('Licence number')).toHaveValue('012345678');
    expect(screen.getByLabelText('Card number')).toHaveValue('ABC0000123');
    expectSingleRequest('163', { option: 'QLD' });
});

test('an invalid licence missing its card can be fixed before validating', async () => {
    open('164', { valid: true, summary: 'Accepted by server' });
    const sample = samples['164'].invalid.find(value => value.split(' | ').length === 2);
    click('Use ' + sample + ' in validator');
    expect(screen.getByLabelText('Card number')).toHaveValue('');
    expect(global.fetch).not.toHaveBeenCalled();
    change('Card number', '00000123');
    click('Validate');
    expect(await screen.findByText('Accepted by server')).toBeVisible();
    expectSingleRequest('164', { value: sample + ' | 00000123' });
});

test('the existing NZ generator transfers the version including leading zeros', async () => {
    open('40', { licence: 'ZZ123456', version: '007' });
    change('Three-digit version (optional)', '007');
    click('Generate');
    expect(await screen.findByDisplayValue('ZZ123456')).toBeInTheDocument();
    click('Use in validator');
    expect(screen.getByLabelText('Licence and optional version')).toHaveValue('ZZ123456-007');
    expectSingleRequest('40', { input: '007' });
});

test('GB driver details are sent together to the handler', async () => {
    open('171', { value: 'LEE99052290J99AB' });
    change('Month encoding', 'offset');
    change('Surname (optional)', 'Lee');
    change('Initials (optional)', 'J');
    change('Date of birth (YYYY-MM-DD, optional)', '2000-02-29');
    click('Generate');
    expect(await screen.findByDisplayValue('LEE99052290J99AB')).toBeInTheDocument();
    expectSingleRequest('171', { option: 'offset', input: 'Lee | J | 2000-02-29' });
});

test('MRZ preserves both lines from generator to validator', async () => {
    const value = samples['207'].examples[0];
    open('207', { value });
    click('Generate');
    expect(await screen.findByRole('button', { name: 'Use in validator' })).toBeInTheDocument();
    expect(screen.getByLabelText('Passport MRZ')).toHaveValue(value);
    click('Use in validator');
    expect(screen.getByLabelText('Passport MRZ')).toHaveValue(value);
    expectSingleRequest('207', { option: 'AUS' });
});

test('VIN format mode sends the selected rule with an unchanged value', async () => {
    open('178', { valid: true, summary: 'Format returned by handler' });
    change('VIN rule', 'shape');
    change('VIN', 'WVWZZZ1JZXW000001');
    click('Validate');
    expect(await screen.findByText('Format returned by handler')).toBeVisible();
    expectSingleRequest('178', { value: 'WVWZZZ1JZXW000001', option: 'shape' });
});
