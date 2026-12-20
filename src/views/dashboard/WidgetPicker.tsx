import React, { useState } from 'react';
import Icon from '../../components/Icon';
import { locations, matchesRegion, searchWidgets, widgets } from '../widgets/widgetCatalogue';
import { categories } from '../widgets/categories';
import { useDashboard } from './DashboardContext';
import { sectionName } from './layout';

export default function WidgetPicker({ close }: { close: () => void }) {
    const { items, toggle, layout } = useDashboard();
    const [section, setSection] = useState<number>();
    const destination = section !== undefined && layout.sections[section] ? section : layout.sections.length - 1;
    const [query, setQuery] = useState('');
    const [region, setRegion] = useState('');
    const [category, setCategory] = useState('');
    const results = (query.trim() ? searchWidgets(query) : widgets)
        .filter(item => matchesRegion(region, item.region, item) && (!category || item.topics.includes(category)));

    return (
        <section id="widget-picker" aria-label="Add widgets" className="mb-6 rounded-xl border border-gray-200 bg-white shadow-sm"
            onKeyDown={event => { if (event.key === 'Escape' && items.length) close(); }}>
            <div className="flex flex-wrap items-center gap-2 border-b border-gray-200 p-3 sm:p-4">
                <div className="flex w-full items-center justify-between gap-2 mb-1">
                    <h2 className="font-semibold text-gray-900">Browse widgets</h2>
                    <span className="text-sm text-gray-500" aria-live="polite">{results.length} {results.length === 1 ? 'result' : 'results'}</span>
                </div>
                {layout.sections.length > 1 && (
                    <label className="flex w-full items-center gap-3 text-sm">
                        Add to
                        <select className="max-w-full min-w-0 rounded-lg border border-gray-300 bg-white px-3 py-2"
                            aria-label="Add to section" value={destination} onChange={e => setSection(Number(e.target.value))}>
                            {layout.sections.map((group, index) => <option key={index} value={index}>{sectionName(group)}</option>)}
                        </select>
                    </label>
                )}
                <input aria-label="Filter widgets" type="search" placeholder="Search by name or keyword" autoComplete="off"
                    className="min-w-0 w-full sm:w-auto flex-auto rounded-lg border border-gray-300 py-2 px-3"
                    value={query} onChange={event => setQuery(event.target.value)} />
                <select aria-label="Region" className="min-w-0 rounded-lg border border-gray-300 bg-white py-2 px-3 grow sm:grow-0 text-sm h-10"
                    value={region} onChange={event => setRegion(event.target.value)}>
                    <option value="">All regions</option>
                    {locations.map(name => <option key={name}>{name}</option>)}
                </select>
                <select aria-label="Category" className="min-w-0 rounded-lg border border-gray-300 bg-white py-2 px-3 grow sm:grow-0 text-sm h-10"
                    value={category} onChange={event => setCategory(event.target.value)}>
                    <option value="">All categories</option>
                    {categories.map(name => <option key={name}>{name}</option>)}
                </select>
            </div>
            <ul className="grid md:grid-cols-2 overflow-y-auto overscroll-contain rounded-b-xl"
                style={{ maxHeight: 'min(31rem, 52vh)' }}>
                {results.map(item => {
                    const added = items.includes(item);
                    return (
                        <li key={item.id} className="border-b border-gray-100 md:odd:border-r min-w-0">
                            <button type="button" aria-pressed={added} aria-label={item.title}
                                title={added ? 'Remove from dashboard' : 'Add to dashboard'}
                                className={`h-full w-full flex items-center justify-between gap-3 px-4 py-3 text-left hover:bg-sky-50 focus-visible:bg-sky-50 ${added ? 'bg-sky-50' : ''}`}
                                onClick={() => toggle(item, destination)}>
                                <span className="min-w-0 text-sm font-medium break-words">
                                    {item.title}
                                    <span className="block text-xs font-normal text-gray-500 mt-1">{item.country || item.region} · {item.topics[0]}</span>
                                </span>
                                <span className="inline-flex shrink-0 items-center gap-1 text-sm font-semibold text-sky-700">
                                    <Icon name={added ? 'check' : 'add'} size={16} /> {added ? 'Added' : 'Add'}
                                </span>
                            </button>
                        </li>
                    );
                })}
                {!results.length && <li className="px-4 py-6 text-gray-600">No matching widgets</li>}
            </ul>
        </section>
    );
}
