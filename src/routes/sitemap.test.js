import { readFileSync } from 'fs';
import { createSitemap } from '../../scripts/generate-sitemap';
import { widgets } from '../views/widgets/widgetCatalogue';

test('the sitemap lists each public page and directory widget exactly once', () => {
    const xml = new DOMParser().parseFromString(createSitemap(), 'application/xml');
    expect(xml.documentElement.localName).toBe('urlset');
    expect(xml.documentElement.namespaceURI).toBe('http://www.sitemaps.org/schemas/sitemap/0.9');
    const urls = Array.from(xml.querySelectorAll('url > loc'), node => node.textContent);
    const paths = ['/', '/widgets', '/dashboard', '/contact', ...widgets.map(widget => widget.url)];
    expect(urls.sort()).toEqual(paths.map(path => 'https://testerwidgets.com' + path).sort());
    expect(new Set(urls).size).toBe(urls.length);
    expect(urls.some(url => /[?#]/.test(url))).toBe(false);
    for (const widget of widgets) {
        expect(widget.url).toMatch(new RegExp(`^/widgets/${widget.id}/[a-z0-9-]+$`));
    }
});

test('robots.txt advertises the production sitemap', () => {
    expect(readFileSync('public/robots.txt', 'utf8')).toMatch(/^Sitemap: https:\/\/testerwidgets\.com\/sitemap\.xml$/m);
});
