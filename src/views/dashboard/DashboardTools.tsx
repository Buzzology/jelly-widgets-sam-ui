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
        <div className="dashboard-width">
            <div className="dashboard-toolbar">
                <div className="mr-auto min-w-0">
                    <h1>Dashboard</h1>
                    <p className="mt-1 text-xs sm:text-sm text-slate-600">
                        {items.length ? items.length + (items.length === 1 ? ' widget' : ' widgets') : 'Choose the widgets you use most.'}
                        {hasSections(layout) && <> · {layout.sections.length} {layout.sections.length === 1 ? 'section' : 'sections'}</>}
                    </p>
                </div>
                <div className="dashboard-tools">
                    <label className="dashboard-density">
                        <input type="checkbox" className="compact-switch" checked={layout.compact}
                            onChange={e => save({ ...layout, compact: e.target.checked })} />
                        Compact
                    </label>
                    {items.length > 0 && <button type="button" className="dashboard-tool" aria-expanded={templates}
                        onClick={toggleTemplates}><Icon name="grid" size={16} /> Templates</button>}
                    <button type="button" className="dashboard-tool" aria-label="+ Add section"
                        onClick={() => setAdding(true)}><Icon name="section" /> Add section</button>
                </div>
                <div className="dashboard-actions">
                    <input type="file" hidden ref={input} accept=".json,application/json" aria-label="Dashboard file" onChange={importFile} />
                    <ActionMenu label="Share and import" trigger={<><Icon name="share" /><span className="hidden sm:inline">Share</span></>}>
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
                    {children}
                </div>
            </div>
            {error && <p role="alert" className="mt-2 text-sm text-red-700">{error}</p>}
            {adding && <div className="mt-4 rounded-xl border border-gray-200 bg-white p-4"><SectionEditor close={() => setAdding(false)} /></div>}
        </div>
    );
}
