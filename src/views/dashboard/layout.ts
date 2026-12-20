import { EnumWidgetId as Id } from '../../@types/Widget';
import { widgetsById } from '../widgets/widgetCatalogue';
import { readPreference } from '../../components/widgets/preferences';

export type Section = { name: string; widgets: Id[]; collapsed?: boolean };
export type Layout = { version: 1; compact: boolean; sections: Section[] };

export const dashboardKey = 'dashboard.v1';

function flatLayout(ids: Id[], compact = false): Layout {
    return { version: 1, compact, sections: [{ name: '', widgets: ids }] };
}

export function hasSections(layout: Layout) {
    return layout.sections.length > 1 || !!layout.sections[0].name;
}

export function sectionName(section: Section) {
    return section.name || 'General';
}

// Only the layout crosses the clipboard/file boundary. Never hydrate forms or preferences from a link.
export function parseLayout(data: unknown, stored = false): Layout | null {
    const value = Array.isArray(data) ? flatLayout(data) : data;
    if (!value || typeof value !== 'object') return null;
    const { version, compact, sections } = value as Partial<Layout>;
    if (version !== 1 || typeof compact !== 'boolean' || !Array.isArray(sections) || !sections.length) return null;
    const clean: Section[] = [];
    const seen = new Set<Id>();
    for (const section of sections) {
        if (!section || typeof section.name !== 'string' || !Array.isArray(section.widgets)) return null;
        const widgets: Id[] = [];
        for (const id of section.widgets) {
            if (!widgetsById.has(id) || seen.has(id)) {
                if (stored) continue;
                return null;
            }
            seen.add(id);
            widgets.push(id);
        }
        clean.push({ name: section.name.trim(), widgets, ...(stored && section.collapsed === true && { collapsed: true }) });
    }
    if (!stored && !seen.size && !clean.some(section => section.name)) return null;
    return { version, compact, sections: clean };
}

export function loadLayout() {
    return parseLayout(readPreference(dashboardKey), true) ?? flatLayout([]);
}

// Collapse is a local viewing preference. Keep files and links compatible with older layouts.
export function portableLayout(layout: Layout): Layout {
    return { ...layout, sections: layout.sections.map(({ name, widgets }) => ({ name, widgets })) };
}

export function mergeLayouts(current: Layout, incoming: Layout): Layout {
    const seen = new Set(current.sections.flatMap(section => section.widgets));
    const sections = hasSections(current) || seen.size ? current.sections.slice() : [];
    for (const section of incoming.sections) {
        const additions = section.widgets.filter(id => !seen.has(id));
        if (!additions.length) continue;
        additions.forEach(id => seen.add(id));
        const index = sections.findIndex(group =>
            sectionName(group).toLowerCase() === sectionName(section).toLowerCase());
        if (index < 0) {
            sections.push({ name: section.name, widgets: additions });
        } else {
            const group = sections[index];
            sections[index] = { ...group, widgets: [...group.widgets, ...additions] };
        }
    }
    return sections.length ? { ...current, sections } : current;
}

export function shareLink(layout: Layout) {
    const url = new URL('/dashboard', window.location.origin);
    if (hasSections(layout)) {
        // Keep user-defined section names in the fragment, out of HTTP requests.
        url.hash = 'layout=' + encodeURIComponent(JSON.stringify(portableLayout(layout)));
    } else {
        url.search = 'widgets=' + layout.sections[0].widgets.join(',') + (layout.compact ? '&compact=1' : '');
    }
    return url.href;
}

export function sharedLayout(search: string, hash: string): Layout | null | undefined {
    if (hash.startsWith('#layout=')) {
        try {
            return parseLayout(JSON.parse(decodeURIComponent(hash.slice('#layout='.length))));
        } catch {
            return null;
        }
    }
    const params = new URLSearchParams(search);
    const ids = params.get('widgets');
    if (ids === null) return undefined;
    return parseLayout(flatLayout(ids.split(',') as Id[], params.get('compact') === '1'));
}

export function moveWidget(layout: Layout, id: Id, section: number, position?: number): Layout {
    const sections = layout.sections.map(group => ({ ...group, widgets: group.widgets.filter(key => key !== id) }));
    delete sections[section].collapsed;
    const target = sections[section].widgets;
    target.splice(position ?? target.length, 0, id);
    return { ...layout, sections };
}

export function removeSection(layout: Layout, index: number): Layout {
    const sections = layout.sections.slice();
    const [removed] = sections.splice(index, 1);
    if (!sections.length) return { ...layout, sections: [{ widgets: removed.widgets, name: '' }] };
    // Merge with the neighbour so removing a heading preserves every widget.
    const target = Math.max(index - 1, 0);
    const existing = sections[target];
    sections[target] = {
        ...existing,
        widgets: index ? [...existing.widgets, ...removed.widgets] : [...removed.widgets, ...existing.widgets],
    };
    return { ...layout, sections };
}
