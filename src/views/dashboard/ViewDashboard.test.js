import React from 'react';
import { fireEvent, render, screen, within } from '@testing-library/react';
import { Provider } from 'react-redux';
import App from '../../App';
import { EnumWidgetId } from '../../@types/Widget';
import { store } from '../../store/root';
import { searchWidgets, widgets } from '../widgets/widgetCatalogue';
import { templates } from './Templates';
import { mergeLayouts, parseLayout, shareLink, sharedLayout } from './layout';
import { rememberWidget } from '../../components/widgets/preferences';

const key = 'testerwidgets.dashboard.v1';
const original = { fetch: global.fetch, tag: window.gtag, scroll: window.scrollTo, path: window.location.pathname };

beforeEach(() => {
    global.fetch = jest.fn();
    window.gtag = jest.fn();
    window.scrollTo = jest.fn();
});

afterEach(() => {
    jest.restoreAllMocks();
    global.fetch = original.fetch;
    window.gtag = original.tag;
    window.scrollTo = original.scroll;
    localStorage.clear();
    window.history.replaceState(null, '', original.path);
});

function open(path = '/dashboard') {
    window.history.replaceState(null, '', path);
    return render(<Provider store={store}><App /></Provider>);
}

const click = name => fireEvent.click(screen.getByRole('button', { name }));
const change = (element, value) => fireEvent.change(element, { target: { value } });
const saved = () => JSON.parse(localStorage.getItem(key));
const titles = () => screen.queryAllByRole('article').map(card => within(card).getByRole('heading').textContent);

test('the directory, search and dashboard cover the same widgets', () => {
    expect(widgets.map(item => item.id).sort()).toEqual(Object.values(EnumWidgetId).sort());
    for (const item of widgets) {
        expect(item.url.split('/')[2]).toBe(item.id);
        expect(searchWidgets(item.title)).toContain(item);
    }
    expect(searchWidgets('Au Tax file VALID')[0].id).toBe(EnumWidgetId.AUSTRALIAN_TAX_FILE_NUMBER_VALIDATOR);
    expect(searchWidgets('NZ bank account').map(item => item.id)).toEqual(['21', '13', '150', '151']);
    expect(searchWidgets('drivers license NSW').map(item => item.id)).toEqual(['163', '164']);
    expect(searchWidgets('UK driving licence').map(item => item.id)).toEqual(['171', '172', '173', '174']);
    expect(searchWidgets('GTIN 13')).toEqual(searchWidgets('gtin13'));
    expect(searchWidgets('Tonga phone').map(item => item.id)).toEqual(['53', '54']);
    expect(searchWidgets('UK NINO')[0].id).toBe(EnumWidgetId.UK_NATIONAL_INSURANCE_VALIDATOR);
});

test('header search handles keyboard selection, dismissal, no matches and saving from a widget page', () => {
    open('/widgets');
    const search = screen.getByRole('combobox', { name: 'Search widgets' });
    change(search, 'unmatched string');
    expect(screen.getByText('No matching widgets')).toBeInTheDocument();
    fireEvent.keyDown(search, { key: 'Escape' });
    expect(search).toHaveAttribute('aria-expanded', 'false');
    change(search, 'abn');
    fireEvent.keyDown(search, { key: 'ArrowDown' });
    const list = screen.getByRole('listbox', { name: 'Matching widgets' });
    expect(within(list).getByRole('option', { selected: true })).toHaveTextContent('ABN validator');
    fireEvent.keyDown(search, { key: 'Enter' });
    expect(window.location.pathname).toBe('/widgets/8/australian-business-number-validator');
    click('Add to dashboard');
    expect(saved()).toEqual(['8']);
    click('Remove from dashboard');
    expect(saved()).toEqual([]);
    click('Add to dashboard');
    fireEvent.click(screen.getByRole('link', { name: 'Dashboard' }));
    expect(titles()).toEqual(['ABN validator']);
    expect(global.fetch).not.toHaveBeenCalled();
});

test('the picker filters by region and name and saves only the ordered IDs across reloads', () => {
    const { unmount } = open();
    change(screen.getByLabelText('Region'), 'New Zealand');
    change(screen.getByLabelText('Filter widgets'), 'nhi');
    click('NZ NHI generator');
    click('NZ NHI validator');
    click('Done');
    change(screen.getByLabelText('NHI number'), 'unsaved input');
    click('Manage NZ NHI validator');
    click('Move NZ NHI validator earlier');
    expect(titles()).toEqual(['NZ NHI validator', 'NZ NHI generator']);
    expect(screen.getByLabelText('NHI number')).toHaveValue('unsaved input');
    expect(saved()).toEqual(['20', '19']);
    unmount();
    open();
    expect(titles()).toEqual(['NZ NHI validator', 'NZ NHI generator']);
    expect(screen.getByLabelText('NHI number')).toHaveValue('');
    click('Manage NZ NHI generator');
    click('Remove NZ NHI generator');
    expect(saved()).toEqual(['20']);
    click('Manage NZ NHI validator');
    click('Remove NZ NHI validator');
    expect(screen.getByLabelText('Filter widgets')).toBeInTheDocument();
    expect(saved()).toEqual([]);
    expect(global.fetch).not.toHaveBeenCalled();
});

test('dashboard cards keep the widget link and location separate from the run action', () => {
    localStorage.setItem(key, JSON.stringify(['3', '52']));
    open();
    for (const [title, region, topic, action] of [
        ['TFN generator', 'Australia', 'Business & tax', 'Generate'],
        ['Fiji phone number validator', 'Fiji', 'Contact & address', 'Validate'],
    ]) {
        const card = within(screen.getByRole('article', { name: title }));
        expect(card.getByRole('link', { name: title })).toHaveAttribute('href', widgets.find(item => item.title === title).url);
        expect(card.getByText(region)).toBeVisible();
        expect(card.getByText(topic)).toBeVisible();
        expect(card.getByRole('button', { name: action })).toBeEnabled();
        expect(card.getByRole('button', { name: 'Manage ' + title })).toBeEnabled();
    }
    expect(global.fetch).not.toHaveBeenCalled();
});

test('stale and duplicate IDs are ignored and only the clicked widget runs', async () => {
    localStorage.setItem(key, JSON.stringify(['7', 'unknown', '7', null, '8']));
    open();
    expect(titles()).toEqual(['ABN generator', 'ABN validator']);
    expect(global.fetch).not.toHaveBeenCalled();
    global.fetch.mockImplementation(async (url, options) => {
        const { batchId, requestItems } = JSON.parse(options.body);
        return {
            ok: true,
            json: async () => ({
                batchId,
                responseItems: [{ ...requestItems[0], batchId, success: true, data: { abn: 'server value' }, messages: [] }],
            }),
        };
    });
    click('Generate');
    expect(await screen.findByDisplayValue('server value')).toBeInTheDocument();
    click('Manage ABN generator');
    click('Move ABN generator later');
    click('Use in validator');
    expect(screen.getAllByDisplayValue('server value')).toHaveLength(2);
    expect(window.location.pathname).toBe('/dashboard');
    expect(global.fetch).toHaveBeenCalledTimes(1);
    const [url, options] = global.fetch.mock.calls[0];
    expect(url).toMatch(/\/execute-batch$/);
    expect(JSON.parse(options.body).requestItems).toEqual([expect.objectContaining({ widgetId: '7' })]);
    expect(saved()).toEqual(['8', '7']);
});

test('a drop saves the new position while Escape cancels the drag', () => {
    localStorage.setItem(key, JSON.stringify(['7', '8', '19']));
    open();
    const [first, , last] = screen.getAllByRole('article');
    const grip = within(first).getByTitle('Drag to rearrange');
    // jsdom has no pointer capture or layout for hit testing.
    grip.setPointerCapture = jest.fn();
    const elementFromPoint = document.elementFromPoint;
    document.elementFromPoint = x => x === 100 ? first : last;
    function pointer(type, clientX) {
        const event = new MouseEvent(type, { bubbles: true, clientX, clientY: 100 });
        fireEvent(grip, Object.assign(event, { pointerId: 1, isPrimary: true }));
    }
    try {
        pointer('pointerdown', 100);
        pointer('pointermove', 300);
        fireEvent.keyDown(window, { key: 'Escape' });
        pointer('pointerup', 300);
        expect(saved()).toEqual(['7', '8', '19']);
        pointer('pointerdown', 100);
        pointer('pointermove', 300);
        pointer('pointerup', 300);
        expect(saved()).toEqual(['8', '19', '7']);
        expect(titles()).toEqual(['ABN validator', 'NZ NHI generator', 'ABN generator']);
        expect(global.fetch).not.toHaveBeenCalled();
    } finally {
        document.elementFromPoint = elementFromPoint;
    }
});

test('malformed or unavailable storage leaves the dashboard usable', () => {
    localStorage.setItem(key, '{');
    open();
    expect(titles()).toEqual([]);
    jest.spyOn(Storage.prototype, 'setItem').mockImplementation(() => { throw new Error('Unavailable'); });
    change(screen.getByLabelText('Filter widgets'), 'fiji tin');
    click('Fiji TIN generator');
    click('Done');
    expect(titles()).toEqual(['Fiji TIN generator']);
    expect(screen.getByRole('status')).toHaveTextContent('Browser storage is unavailable');
    expect(global.fetch).not.toHaveBeenCalled();
});

test('sections keep live form values when moved and preserve widgets when a heading is removed', () => {
    localStorage.setItem(key, '["7","8"]');
    open();
    change(screen.getByLabelText('Australian Business Number', { selector: 'input[name="txt-validate"]' }), 'typed value');
    click('+ Add section');
    change(screen.getByLabelText('Section name'), 'Payroll');
    click('Create section');
    click('Manage ABN validator');
    change(screen.getByLabelText('Move ABN validator to section'), '1');
    click('Manage section Payroll');
    click('Rename Payroll');
    change(screen.getByLabelText('Section name'), 'Invoicing');
    click('Save name');
    click('Manage section Invoicing');
    click('Move section Invoicing earlier');
    fireEvent.click(screen.getByLabelText('Compact'));
    expect(saved()).toEqual({
        version: 1, compact: true,
        sections: [{ name: 'Invoicing', widgets: ['8'] }, { name: '', widgets: ['7'] }],
    });
    expect(titles()).toEqual(['ABN validator', 'ABN generator']);
    click('Manage section Invoicing');
    click('Remove section Invoicing');
    expect(screen.getByDisplayValue('typed value')).toBeInTheDocument();
    expect(saved().sections).toEqual([{ name: '', widgets: ['8', '7'] }]);
    expect(global.fetch).not.toHaveBeenCalled();
});

test('links round trip compact sections and JSON parsing discards unrelated fields', () => {
    const layout = {
        version: 1, compact: true,
        sections: [{ name: 'NZ & AU #1', widgets: ['8', '19'] }, { name: 'Pacific', widgets: ['51'] }],
    };
    const link = new URL(shareLink(layout));
    expect(link.search).toBe('');
    expect(sharedLayout(link.search, link.hash)).toEqual(layout);
    expect(parseLayout({ ...layout, inputs: ['ignored'] })).toEqual(layout);
    expect(parseLayout({ ...layout, version: 2 })).toBeNull();
    expect(parseLayout(['1', '1'])).toBeNull();
    expect(sharedLayout('?widgets=7,999', '')).toBeNull();
    expect(sharedLayout('', '#layout=%')).toBeNull();
});

test('a shared layout can be used without replacing saved settings until explicitly accepted', () => {
    localStorage.setItem(key, '["8"]');
    const { unmount } = open('/dashboard?widgets=19,20');
    expect(titles()).toEqual(['NZ NHI generator', 'NZ NHI validator']);
    expect(saved()).toEqual(['8']);
    click('Cancel');
    expect(titles()).toEqual(['ABN validator']);
    unmount();
    open('/dashboard?widgets=19,20');
    click('Replace my dashboard');
    expect(saved()).toEqual(['19', '20']);
    expect(window.location.search).toBe('');
    expect(global.fetch).not.toHaveBeenCalled();
});

test('recents show five distinct tools in execution order and clicking a sample only fills the input', () => {
    ['1', '2', '3', '4', '5', '6', '5'].forEach(rememberWidget);
    open('/widgets/2');
    const search = screen.getByRole('combobox', { name: 'Search widgets' });
    fireEvent.focus(search);
    const list = screen.getByRole('listbox', { name: 'Recently used' });
    const options = within(list).getAllByRole('option');
    expect(options).toHaveLength(5);
    expect(options[0]).toHaveTextContent('IRD number generator (before April 2026)');
    fireEvent.blur(search);
    click('Use 344655339 in validator');
    expect(screen.getByDisplayValue('344655339')).toHaveFocus();
    click('Use 311811711 in validator');
    expect(screen.getByDisplayValue('311811711')).toHaveFocus();
    expect(JSON.stringify(localStorage)).not.toContain('311811711');
    expect(global.fetch).not.toHaveBeenCalled();
});

test('generator choices survive navigation while text inputs are never saved', () => {
    const { unmount } = open('/widgets/23');
    change(screen.getByLabelText('Business number type'), '0088');
    change(screen.getByLabelText('Business number (optional)'), 'private input');
    unmount();
    open('/widgets/23');
    expect(screen.getByLabelText('Business number type')).toHaveValue('0088');
    expect(screen.getByLabelText('Business number (optional)')).toHaveValue('');
    expect(JSON.stringify(localStorage)).not.toContain('private input');
    expect(global.fetch).not.toHaveBeenCalled();
});

test('a file import previews the saved layout and rejects broken files without replacing it', async () => {
    localStorage.setItem(key, '["7"]');
    open();
    const file = screen.getByLabelText('Dashboard file');
    fireEvent.change(file, { target: { files: [{ text: async () => '{' }] } });
    expect(await screen.findByRole('alert')).toHaveTextContent('Unable to read');
    expect(saved()).toEqual(['7']);
    fireEvent.change(file, { target: { files: [{ text: async () => '["20","19"]' }] } });
    expect(await screen.findByText('Imported dashboard preview')).toBeInTheDocument();
    expect(titles()).toEqual(['NZ NHI validator', 'NZ NHI generator']);
    expect(saved()).toEqual(['7']);
    click('Replace my dashboard');
    expect(saved()).toEqual(['20', '19']);
    expect(global.fetch).not.toHaveBeenCalled();
});

test('the directory combines country and action filters', () => {
    open('/widgets');
    change(screen.getByLabelText('Country or region'), 'Fiji');
    change(screen.getByLabelText('Widget type'), 'validate');
    const links = screen.getAllByRole('link', { name: /^(Generate|Validate) / });
    expect(links.map(link => link.pathname.split('/')[2]).sort()).toEqual(['52', '66']);
    click('Clear filters');
    expect(screen.getByText(`${widgets.length} widgets`)).toBeVisible();
    expect(screen.getAllByRole('link', { name: /^(Generate|Validate) / })).toHaveLength(widgets.length);
    for (const region of new Set(widgets.map(item => item.region))) {
        const group = screen.getByRole('region', { name: region });
        const urls = within(group).getAllByRole('link').map(link => link.pathname);
        expect(urls.sort()).toEqual(widgets.filter(item => item.region === region).map(item => item.url).sort());
    }
    expect(global.fetch).not.toHaveBeenCalled();
});

test('all catalogue actions are categorised and every template is a valid shareable layout', () => {
    expect(widgets.filter(w => !w.topics.length).map(w => w.title)).toEqual([]);
    for (const { sections } of templates) {
        const value = { version: 1, compact: false, sections };
        expect(parseLayout(value)).toEqual(value);
    }
});

test('directory links round trip all three filters and never include unrelated URL parameters', async () => {
    const { unmount } = open('/widgets?source=extra');
    change(screen.getByLabelText('Category'), 'Banking & payments');
    change(screen.getByLabelText('Country or region'), 'New Zealand');
    change(screen.getByLabelText('Widget type'), 'validate');
    const url = window.location.pathname + window.location.search;
    const results = () => screen.getAllByRole('link', { name: /^Validate / }).map(l => l.pathname);
    const links = results();
    expect(links).toContain('/widgets/13/new-zealand-bank-account-validator');
    expect(links).not.toContain('/widgets/20/new-zealand-nhi-validator');
    expect(screen.queryByRole('link', { name: /^Generate / })).not.toBeInTheDocument();
    const clipboard = navigator.clipboard;
    const writeText = jest.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText } });
    try {
        click('Copy link');
        expect(await screen.findByText('Copied')).toBeVisible();
        const copied = new URL(writeText.mock.calls[0][0]);
        expect([...copied.searchParams.keys()]).toEqual(['region', 'category', 'type']);
    } finally {
        Object.defineProperty(navigator, 'clipboard', { configurable: true, value: clipboard });
    }
    unmount();
    open(url);
    expect(results()).toEqual(links);
    click('Clear filters');
    expect(window.location.search).toBe('?source=extra');
    expect(global.fetch).not.toHaveBeenCalled();
});

test('a category narrows dashboard search and can be reset', () => {
    open();
    change(screen.getByLabelText('Filter widgets'), 'ABN');
    change(screen.getByLabelText('Category'), 'Healthcare');
    expect(screen.getByText('No matching widgets')).toBeVisible();
    change(screen.getByLabelText('Category'), 'Business & tax');
    click('ABN generator');
    expect(saved()).toEqual(['7']);
    expect(global.fetch).not.toHaveBeenCalled();
});

test('cancel and merge a template without discarding drafts or duplicating existing tools', () => {
    localStorage.setItem(key, '["8","3"]');
    open();
    change(screen.getByLabelText('Australian Business Number'), 'in progress');
    click('Templates');
    click('Preview Australian payroll');
    expect(saved()).toEqual(['8', '3']);
    click('Cancel');
    expect(screen.getByDisplayValue('in progress')).toBeVisible();
    click('Preview Australian payroll');
    click('Merge into my dashboard');
    expect(saved().sections.map(s => s.widgets)).toEqual([['8', '3'], ['4','70','71'], ['72','73','75','76']]);
    expect(screen.getByDisplayValue('in progress')).toBeVisible();
    expect(localStorage.getItem(key)).not.toContain('in progress');
    expect(global.fetch).not.toHaveBeenCalled();
});

test('a shared dashboard merges by section name and preserves compact mode', () => {
    const current = { version: 1, compact: true, sections: [{ name: 'Payroll', widgets: ['3', '4'] }] };
    const other = { version: 1, compact: false, sections: [
        { name: 'payroll', widgets: ['3', '70'] }, { name: 'Other', widgets: ['4'] }, { name: 'NZ', widgets: ['19'] },
    ] };
    const expected = { ...current, sections: [{ name: 'Payroll', widgets: ['3','4','70'] }, { name: 'NZ', widgets: ['19'] }] };
    expect(mergeLayouts(current, other)).toEqual(expected);
    expect(mergeLayouts(expected, other)).toEqual(expected);
    localStorage.setItem(key, JSON.stringify(current));
    const link = new URL(shareLink(other));
    open(link.pathname + link.hash);
    click('Merge into my dashboard');
    expect(saved()).toEqual(expected);
    expect(window.location.hash).toBe('');
    expect(global.fetch).not.toHaveBeenCalled();
});

test('section collapse keeps drafts mounted and saves only local visibility', () => {
    localStorage.setItem(key, JSON.stringify({ version: 1, compact: false, sections: [{ name: 'Company', widgets: ['8'] }] }));
    const { unmount } = open();
    change(screen.getByLabelText('Australian Business Number'), 'draft');
    click('Company');
    expect(screen.queryByRole('article')).not.toBeInTheDocument();
    expect(saved().sections[0].collapsed).toBe(true);
    expect(decodeURIComponent(shareLink(saved()))).not.toContain('collapsed');
    click('Company');
    expect(screen.getByDisplayValue('draft')).toBeVisible();
    click('Company');
    unmount();
    open();
    expect(screen.getByRole('button', { name: 'Company' })).toHaveAttribute('aria-expanded', 'false');
    click('Company');
    expect(screen.getByLabelText('Australian Business Number')).toHaveValue('');
});

test('a transfer opens a collapsed destination on the same dashboard', () => {
    localStorage.setItem(key, JSON.stringify({ version: 1, compact: false, sections: [
        { name: 'First', widgets: ['7'] }, { name: 'Second', widgets: ['8'], collapsed: true },
    ] }));
    open();
    expect(titles()).toEqual(['ABN generator']);
    click('Open validator');
    expect(titles()).toEqual(['ABN generator', 'ABN validator']);
    expect(screen.getByRole('button', { name: 'Second' })).toHaveAttribute('aria-expanded', 'true');
    expect(window.location.pathname).toBe('/dashboard');
});
