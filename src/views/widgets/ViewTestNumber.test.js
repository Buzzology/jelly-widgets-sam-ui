import React from 'react';
import { Provider } from 'react-redux';
import { MemoryRouter } from 'react-router-dom';
import { fireEvent, render, screen } from '@testing-library/react';
import { store } from '../../store/root';
import { EnumWidgetId } from '../../@types/Widget';
import { testNumberGroups } from './TestNumberPages';
import ViewTestNumber from './ViewTestNumber';
import ViewWidgetsList from './ViewWidgetsList';

const originalFetch = global.fetch;
const originalTag = window.gtag;

afterEach(() => {
    global.fetch = originalFetch;
    window.gtag = originalTag;
});

function openWidget(id, data, messages = []) {
    const group = testNumberGroups.find(g => g.pages.some(p => p.widgetId === id));
    const page = group.pages.find(p => p.widgetId === id);
    window.gtag = jest.fn();
    global.fetch = jest.fn(async (url, options) => {
        const { batchId, requestItems } = JSON.parse(options.body);
        return {
            ok: true,
            json: async () => ({
                batchId,
                responseItems: [{ ...requestItems[0], batchId, success: true, data, messages }],
            }),
        };
    });
    render(
        <Provider store={store}>
            <MemoryRouter>
                <ViewTestNumber page={page} group={group} />
            </MemoryRouter>
        </Provider>
    );
}

function expectSingleRequest(id, payload) {
    expect(global.fetch).toHaveBeenCalledTimes(1);
    const [url, options] = global.fetch.mock.calls[0];
    expect(url).toMatch(/\/execute-batch$/);
    expect(options.method).toBe('POST');
    expect(JSON.parse(options.body).requestItems).toEqual([
        { itemId: expect.any(String), widgetId: id, payload },
    ]);
}

test('the regional directory links to each widget once without requesting results', () => {
    window.gtag = jest.fn();
    global.fetch = jest.fn();
    render(
        <Provider store={store}>
            <MemoryRouter>
                <ViewWidgetsList />
            </MemoryRouter>
        </Provider>
    );
    expect(screen.getByRole('heading', { level: 1, name: 'Generators and Validators' })).toBeVisible();
    expect(screen.getByText(/Create valid test samples and validate your input\. Let us know if there's another tool that you'd like us to build!/)).toBeVisible();
    expect(screen.getByRole('main')).toHaveTextContent('Contact');
    expect(screen.getByRole('heading', { name: 'IBAN Validator' })).toBeVisible();
    expect(screen.getByRole('heading', { name: 'Australian Medicare Number Validator' })).toBeVisible();
    const links = screen.getAllByRole('link', { name: /^(Generate|Validate) / });
    expect(links.map(link => link.pathname.split('/')[2]).sort()).toEqual(Object.values(EnumWidgetId).sort());
    expect(global.fetch).not.toHaveBeenCalled();
});

test.each([
    ['31', 'Stem and practice location (optional)', '486674Y', { base: '486674Y' }, { providerNumber: '486674YB' }],
    ['38', '12-character base (optional)', '0230994598FD', { base: '0230994598FD' }, { icp: '0230994598FDDF1' }],
    ['44', 'First 17 digits (optional)', '00012345678901234', { base: '00012345678901234' }, { sscc: '000123456789012343' }],
])('generator %s keeps the base as text and displays the server value', async (id, label, value, payload, data) => {
    openWidget(id, data);
    fireEvent.change(screen.getByLabelText(label), { target: { value } });
    fireEvent.click(screen.getByRole('button', { name: 'Generate' }));
    expect(await screen.findByDisplayValue(Object.values(data)[0])).toHaveAttribute('readonly');
    expectSingleRequest(id, payload);
});

test('Pacific generators send the line type once and render both formats', async () => {
    openWidget('53', { number: '20123', international: '+67620123' });
    fireEvent.change(screen.getByRole('combobox', { name: 'Line type' }), { target: { value: 'landline' } });
    fireEvent.click(screen.getByRole('button', { name: 'Generate' }));
    expect(await screen.findByDisplayValue('20123')).toHaveAttribute('readonly');
    expect(screen.getByText('+67620123')).toBeInTheDocument();
    expectSingleRequest('53', { type: 'landline' });
});

test('choosing an NHI format waits for Generate and displays the server result', async () => {
    openWidget('19', { nhi: 'ZBN77VL', format: 'expanded' });
    fireEvent.change(screen.getByRole('combobox', { name: 'NHI format' }), { target: { value: 'expanded' } });
    expect(global.fetch).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole('button', { name: 'Generate' }));
    expect(await screen.findByDisplayValue('ZBN77VL')).toHaveAttribute('readonly');
    expectSingleRequest('19', { format: 'expanded' });
});

test('the Peppol generator passes both fields to the server and shows a warning', async () => {
    openWidget('23', {}, [{ type: 'WARNING', message: 'Check the NZBN.' }]);
    fireEvent.change(screen.getByRole('combobox', { name: 'Business number type' }), { target: { value: '0088' } });
    fireEvent.change(screen.getByLabelText('Business number (optional)'), { target: { value: '123' } });
    fireEvent.click(screen.getByRole('button', { name: 'Generate' }));
    expect(await screen.findByText('Check the NZBN.')).toBeInTheDocument();
    expectSingleRequest('23', { scheme: '0088', number: '123' });
});

test('validation runs only on click and preserves leading zeroes', async () => {
    openWidget('30', { code: '010902', valid: true, bankName: 'ANZ' });
    fireEvent.change(screen.getByLabelText('Bank and branch code'), { target: { value: '01-0902' } });
    expect(global.fetch).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole('button', { name: 'Validate' }));
    expect(await screen.findByText(/range for ANZ/)).toBeInTheDocument();
    expectSingleRequest('30', { code: '01-0902' });
});
