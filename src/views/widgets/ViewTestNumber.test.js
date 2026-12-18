import React from 'react';
import { Provider } from 'react-redux';
import { MemoryRouter } from 'react-router-dom';
import { fireEvent, render, screen } from '@testing-library/react';
import { store } from '../../store/root';
import { testNumberGroups } from './TestNumberPages';
import ViewTestNumber from './ViewTestNumber';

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

test('choosing an NHI format waits for Generate and displays the server result', async () => {
    openWidget('19', { nhi: 'ZBN77VL', format: 'expanded' });
    fireEvent.change(screen.getByRole('combobox'), { target: { value: 'expanded' } });
    expect(global.fetch).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole('button', { name: 'Generate' }));
    expect(await screen.findByDisplayValue('ZBN77VL')).toHaveAttribute('readonly');
    expectSingleRequest('19', { format: 'expanded' });
});

test('the Peppol generator passes both fields to the server and shows a warning', async () => {
    openWidget('23', {}, [{ type: 'WARNING', message: 'Check the NZBN.' }]);
    fireEvent.change(screen.getByRole('combobox'), { target: { value: '0088' } });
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
