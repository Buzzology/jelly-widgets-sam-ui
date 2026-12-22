import { writeFileSync } from 'fs';
import { GetContactPageLink } from '../src/routes/RouteLinkHelpers';
import { widgets } from '../src/views/widgets/widgetCatalogue';

const origin = 'https://testerwidgets.com';

export function createSitemap() {
    const paths = ['/', '/widgets', '/dashboard', GetContactPageLink(), ...widgets.map(widget => widget.url)];
    const entries = paths.map(path => {
        const url = new URL(path, origin);
        if (url.origin !== origin || url.search || url.hash) {
            throw new Error(`Unexpected sitemap URL: ${path}`);
        }
        return `  <url><loc>${url.href.replace(/&/g, '&amp;')}</loc></url>`;
    });
    if (new Set(entries).size !== entries.length) throw new Error('Duplicate URL in the sitemap');

    return [
        '<?xml version="1.0" encoding="UTF-8"?>',
        '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
        ...entries,
        '</urlset>',
        '',
    ].join('\n');
}

if (require.main === module) {
    writeFileSync('build/sitemap.xml', createSitemap());
    console.log(`Wrote build/sitemap.xml with ${widgets.length} widget pages.`);
}
