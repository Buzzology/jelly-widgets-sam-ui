import React, { useRef, useState } from 'react';
import CopyButton from '../../components/form/CopyButton';
import Icon from '../../components/Icon';
import ActionMenu from './ActionMenu';
import { useDashboard } from './DashboardContext';
import { hasSections, Layout, parseLayout, portableLayout, shareLink } from './layout';
import { SectionEditor } from './SectionHeading';

type ToolsProps = {
    onImport: (layout: Layout) => void;
    templates: boolean;
    toggleTemplates: () => void;
    children: React.ReactNode;
};

export default function DashboardTools({ onImport, templates, toggleTemplates, children }: ToolsProps) {
    const { layout, items, save } = useDashboard();
    const [adding, setAdding] = useState(false);
    const [error, setError] = useState('');
    const input = useRef<HTMLInputElement>(null);
    const canShare = items.length > 0 || hasSections(layout);
    const link = canShare ? shareLink(layout) : '';

    async function importFile(event: React.ChangeEvent<HTMLInputElement>) {
        const file = event.target.files?.[0];
        event.target.value = '';
        if (!file) return;
        try {
            const next = parseLayout(JSON.parse(await file.text()));
            if (!next) throw new Error();
            setError('');
            onImport(next);
        } catch {
            setError('Unable to read that dashboard. Choose a valid dashboard JSON file.');
        }
    }

    return (
        <div className="mb-6">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-4">
                <div className="mr-auto">
                    <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-gray-900">Dashboard</h1>
                    <p className="mt-1 text-sm text-gray-500">
                        {items.length ? items.length + (items.length === 1 ? ' widget' : ' widgets') : 'Choose the widgets you use most.'}
                        {hasSections(layout) && <> · {layout.sections.length} {layout.sections.length === 1 ? 'section' : 'sections'}</>}
                    </p>
                </div>
                <div className="dashboard-tools order-last flex w-full lg:order-none lg:w-auto items-center gap-2">
                    {items.length > 0 && <button type="button" className="dashboard-secondary" aria-expanded={templates}
                        onClick={toggleTemplates}><Icon name="grid" size={16} /> Templates</button>}
                    <label className="dashboard-density flex items-center gap-2 cursor-pointer text-sm font-medium text-gray-700">
                        <input type="checkbox" className="compact-switch" checked={layout.compact}
                            onChange={e => save({ ...layout, compact: e.target.checked })} />
                        Compact
                    </label>
                    <button type="button" className="dashboard-secondary" aria-label="+ Add section"
                        onClick={() => setAdding(true)}><Icon name="section" /> Add section</button>
                    <input type="file" hidden ref={input} accept=".json,application/json" aria-label="Dashboard file" onChange={importFile} />
                    <ActionMenu label="Share and import" trigger={<><Icon name="share" /> Share</>}>
                        {close => <>
                            {canShare && <>
                                <CopyButton key={link} label="Copy link" value={link} />
                                <a download="testerwidgets-dashboard.json" onClick={close}
                                    href={'data:application/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(portableLayout(layout), null, 2))}>
                                    <Icon name="down" /> Export JSON
                                </a>
                            </>}
                            <button type="button" onClick={() => { close(); input.current?.click(); }}>
                                <Icon name="up" /> Import JSON
                            </button>
                        </>}
                    </ActionMenu>
                </div>
                {children}
            </div>
            {error && <p role="alert" className="mt-2 text-sm text-red-700">{error}</p>}
            {adding && <div className="mt-4 rounded-xl border border-gray-200 bg-white p-4"><SectionEditor close={() => setAdding(false)} /></div>}
        </div>
    );
}
