import React from 'react';
import { render, screen, within } from '@testing-library/react';
import { Provider } from 'react-redux';
import App from '../../App';
import { EnumWidgetId } from '../../@types/Widget';
import { store } from '../../store/root';
import samples from './widgetSamples.json';

const originalFetch = global.fetch;
const originalTag = window.gtag;
const originalScroll = window.scrollTo;
const originalPath = window.location.pathname;

beforeEach(() => {
    global.fetch = jest.fn();
    window.gtag = jest.fn();
    window.scrollTo = jest.fn();
});

afterEach(() => {
    global.fetch = originalFetch;
    window.gtag = originalTag;
    window.scrollTo = originalScroll;
    window.history.replaceState(null, '', originalPath);
});

test.each(Object.entries(EnumWidgetId))('%s renders its static sample lists without API calls', (name, id) => {
    window.history.replaceState(null, '', '/widgets/' + id);
    render(<Provider store={store}><App /></Provider>);

    expect(screen.getByRole('link', { name: 'More Widgets' })).toHaveAttribute('href', '/widgets');
    expect(screen.getByRole('button', { name: 'Export to Excel' })).toBeVisible();
    const page = samples[id];
    const keys = name.endsWith('_GENERATOR') ? ['examples'] : ['invalid', 'valid'];
    const headings = screen.getAllByRole('heading', { level: 3, name: /^Sample / });
    expect(headings).toHaveLength(keys.length);
    keys.forEach((key, index) => {
        const title = key === 'examples' ? page.label : key + ' ' + page.label;
        expect(headings[index]).toHaveTextContent('Sample ' + title);
        const section = within(screen.getByRole('region', { name: 'Sample ' + title }));
        const intro = key === 'examples'
            ? `Here are three ${page.label}. You can generate more using the tool above.`
            : `Here are five ${title} for testing.`;
        expect(section.getByText(intro)).toBeVisible();
        expect(section.getByRole('button', { name: 'Copy all' })).toBeVisible();
        const items = section.getAllByRole('listitem');
        expect(items).toHaveLength(key === 'examples' ? 3 : 5);
        expect(items.map(item => item.textContent)).toEqual(page[key].map(sample =>
            typeof sample === 'string' ? sample : sample.value + ' (' + sample.note + ')'
        ));
    });
    expect(global.fetch).not.toHaveBeenCalled();
});
