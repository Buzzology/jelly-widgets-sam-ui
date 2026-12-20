import React, { useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import LayoutDefault from '../../layouts/LayoutDefault';
import Icon from '../../components/Icon';
import { useDocTitle } from '../../routes/Hooks';
import { widgetsById } from '../widgets/widgetCatalogue';
import DashboardCard from './DashboardCard';
import { useDashboard } from './DashboardContext';
import DashboardTools from './DashboardTools';
import { hasSections, Layout, mergeLayouts, sharedLayout } from './layout';
import SectionHeading from './SectionHeading';
import { useWidgetDrag } from './useWidgetDrag';
import Templates from './Templates';
import { useRequestedWidget } from '../../components/widgets/WidgetTransfer';
import WidgetPicker from './WidgetPicker';
import './dashboard.css';

export default function ViewDashboard() {
    useDocTitle('Dashboard');
    const { layout, items, save, storageFailed } = useDashboard();
    const { drag, handleProps } = useWidgetDrag();
    const [editing, setEditing] = useState(!items.length);
    const pickerButton = useRef<HTMLButtonElement>(null);
    const { search, hash } = useLocation();
    const navigate = useNavigate();
    const [showTemplates, setShowTemplates] = useState(false);
    const [imported, setImported] = useState<{ title: string; layout: Layout }>();
    const preview = imported?.layout ?? sharedLayout(search, hash);
    const populated = items.length > 0 || hasSections(layout);
    const combined = preview && populated ? mergeLayouts(layout, preview) : undefined;
    const additions = combined ? combined.sections.flatMap(group => group.widgets).length - items.length : 0;
    const requested = useRequestedWidget();
    const visible = preview ?? layout;

    useEffect(() => {
        if (!items.length) setEditing(true);
    }, [items.length]);

    // A transfer to a paired widget opens its section before focusing the input.
    useEffect(() => {
        if (preview || !requested || !layout.sections.some(s => s.collapsed && s.widgets.includes(requested))) return;
        save({ ...layout, sections: layout.sections.map(section =>
            section.widgets.includes(requested) ? { ...section, collapsed: undefined } : section) });
    }, [layout, requested, preview, save]);

    function exitPreview(next?: Layout) {
        if (next) {
            save(next);
            setEditing(next.sections.every(section => !section.widgets.length));
            setShowTemplates(false);
        }
        setImported(undefined);
        if (search || hash) navigate('/dashboard', { replace: true });
    }

    // Keep every form keyed under the same grid when it moves between sections.
    const cards = visible.sections.flatMap((section, index) => {
        const collapsed = section.collapsed && !(requested && section.widgets.includes(requested));
        const group = section.widgets.map(id => {
            const item = widgetsById.get(id)!;
            return <DashboardCard key={id} item={item} section={index} collapsed={collapsed} preview={!!preview}
                handle={handleProps(item)}
                highlight={drag?.item === item ? 'opacity-50' : drag?.target === id ? 'ring-2 ring-sky-500' : ''} />;
        });
        if (hasSections(visible)) {
            group.unshift(<SectionHeading key={`section-${index}-${section.name}`} index={index} section={section}
                preview={!!preview} highlighted={drag?.target === `section-${index}`} />);
        }
        return group;
    });

    // Keep drafts mounted when previewing a template or imported layout.
    if (preview) {
        const inPreview = new Set(preview.sections.flatMap(section => section.widgets));
        for (const item of items) {
            if (!inPreview.has(item.id)) cards.push(
                <DashboardCard key={item.id} item={item} inactive section={0} preview handle={{}} highlight="" />
            );
        }
    }

    return (
        <LayoutDefault loading={false}>
            <div className="dashboard-page bg-slate-50 min-h-screen px-4 md:px-6 pt-6 sm:pt-9 pb-12 font-normal text-gray-800">
                <div className="mx-auto max-w-6xl">
                    {preview ? <h1 className="mb-5 text-2xl sm:text-3xl font-semibold tracking-tight">Dashboard</h1> : (
                        <DashboardTools onImport={next => setImported({ title: 'Imported dashboard preview', layout: next })}
                            templates={showTemplates} toggleTemplates={() => setShowTemplates(!showTemplates)}>
                            {items.length > 0 && (
                                <button type="button" ref={pickerButton} aria-expanded={editing}
                                    aria-controls={editing ? 'widget-picker' : undefined}
                                    aria-label={editing ? 'Done' : '+ Add widgets'}
                                    className="dashboard-primary" onClick={() => setEditing(!editing)}>
                                    <Icon name={editing ? 'check' : 'add'} /> {editing ? 'Done' : 'Add widgets'}
                                </button>
                            )}
                        </DashboardTools>
                    )}
                    {storageFailed && <p role="status" className="mb-4">Browser storage is unavailable. Changes will last until you reload.</p>}
                    {preview === null && <p role="alert" className="mb-4 text-red-700">Unable to open this dashboard link.</p>}
                    {preview && (
                        <div className="dashboard-preview">
                            <div className="mr-auto">
                                <h2 className="font-semibold">{imported?.title ?? 'Shared dashboard preview'}</h2>
                                {populated && <p className="text-sm text-gray-600 mt-1">
                                    {additions ? `Merge adds ${additions} new widget${additions === 1 ? '' : 's'} and keeps your existing sections.` :
                                        'All these widgets are already on your dashboard.'}
                                </p>}
                            </div>
                            <button type="button" className="dashboard-link" onClick={() => exitPreview()}>Cancel</button>
                            <button type="button" className={populated ? 'dashboard-secondary' : 'dashboard-primary'}
                                onClick={() => exitPreview(preview)}>
                                {populated ? 'Replace my dashboard' : 'Save as my dashboard'}
                            </button>
                            {combined && additions > 0 && (
                                <button type="button" className="dashboard-primary" onClick={() => exitPreview(combined)}>
                                    <Icon name="add" /> Merge into my dashboard
                                </button>
                            )}
                        </div>
                    )}
                    {!preview && (showTemplates || !items.length) && (
                        <Templates onPreview={(name, next) => setImported({ title: name + ' preview', layout: next })} />
                    )}
                    {!preview && editing && <WidgetPicker close={() => {
                        setEditing(false);
                        pickerButton.current?.focus();
                    }} />}
                    <div className={`grid md:grid-cols-2 items-start ${visible.compact ? 'dashboard-compact gap-3 xl:grid-cols-3' : 'gap-5'}`}>
                        {cards}
                    </div>
                    {drag && (
                        <div aria-hidden="true" className="pointer-events-none fixed z-50 rounded-lg bg-sky-700 text-white px-4 py-2 shadow-md text-sm"
                            style={{ left: drag.x, top: drag.y, transform: 'translate(-50%, -110%)' }}>
                            {drag.item.title}
                        </div>
                    )}
                </div>
            </div>
        </LayoutDefault>
    );
}
