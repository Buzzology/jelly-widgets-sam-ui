import React, { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { searchWidgets, Widget, widgetsById } from '../views/widgets/widgetCatalogue';
import { recentWidgets } from '../components/widgets/preferences';

export default function WidgetSearch() {
    const navigate = useNavigate();
    const [query, setQuery] = useState('');
    const [open, setOpen] = useState(false);
    const [active, setActive] = useState(0);
    const list = useRef<HTMLUListElement>(null);
    const [recent, setRecent] = useState<Widget[]>([]);
    const searching = !!query.trim();
    const results = searching ? searchWidgets(query) : recent;
    const expanded = open && (searching || results.length > 0);

    function openSearch() {
        setRecent(recentWidgets().flatMap(id => widgetsById.get(id) ?? []));
        setActive(0);
        setOpen(true);
    }

    useEffect(() => {
        list.current?.children[active]?.scrollIntoView?.({ block: 'nearest' });
    }, [active, query, expanded]);

    function select(url: string) {
        setOpen(false);
        setQuery('');
        setActive(0);
        navigate(url);
    }

    function onKeyDown(event: React.KeyboardEvent<HTMLInputElement>) {
        if (event.key === 'Escape') {
            event.preventDefault();
            setOpen(false);
        } else if (results.length && (event.key === 'ArrowDown' || event.key === 'ArrowUp')) {
            event.preventDefault();
            const step = event.key === 'ArrowDown' ? 1 : -1;
            setActive(expanded ? (active + step + results.length) % results.length : 0);
            setOpen(true);
        } else if (expanded && event.key === 'Enter' && results[active]) {
            event.preventDefault();
            select(results[active].url);
        }
    }

    return (
        <div className="relative order-last w-full min-w-0 md:order-none md:max-w-lg text-gray-900 font-normal">
            <svg aria-hidden="true" className="pointer-events-none absolute left-3 top-3 h-5 w-5 text-sky-700"
                viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                <circle cx="10" cy="10" r="7" /><path d="m15 15 6 6" />
            </svg>
            <input
                type="search" role="combobox" aria-label="Search widgets" placeholder="Search widgets"
                autoComplete="off" aria-autocomplete="list" aria-expanded={expanded}
                aria-controls={expanded ? 'widget-results' : undefined}
                aria-activedescendant={expanded && results[active] ? `widget-result-${results[active].id}` : undefined}
                className="block w-full h-11 rounded-lg pl-10 pr-3 text-base md:text-sm placeholder-gray-500 shadow-sm focus:outline-none focus:ring-2 focus:ring-sky-300"
                value={query}
                onChange={event => {
                    setQuery(event.target.value);
                    setActive(0);
                    setOpen(true);
                }}
                onFocus={openSearch}
                onClick={() => { if (!open) openSearch(); }}
                onBlur={() => setOpen(false)}
                onKeyDown={onKeyDown}
            />
            {expanded && (
                <div className="absolute mt-2 w-full overflow-hidden rounded-lg border border-gray-200 bg-white shadow-xl text-sm">
                    {!searching && <p className="px-4 pt-3 pb-2 font-semibold text-gray-600">Recently used</p>}
                    <ul id="widget-results" role="listbox" aria-label={searching ? 'Matching widgets' : 'Recently used'} ref={list}
                        className="overflow-y-auto overscroll-contain" style={{ maxHeight: 'min(24rem, 45vh)' }}
                        onMouseDown={event => event.preventDefault()}>
                        {results.map(({ id, title, url, region }, index) => (
                            <li key={id} id={`widget-result-${id}`} role="option" aria-selected={active === index}
                                onClick={() => select(url)}
                                className={`flex items-center justify-between gap-3 px-4 py-3 cursor-pointer hover:bg-sky-100 ${active === index ? 'bg-sky-50 text-sky-800' : ''}`}>
                                <span>{title}</span>
                                <span className="shrink-0 text-xs text-gray-500">{region}</span>
                            </li>
                        ))}
                    </ul>
                    {!results.length && <p className="p-4 text-gray-600" role="status">No matching widgets</p>}
                </div>
            )}
        </div>
    );
}
