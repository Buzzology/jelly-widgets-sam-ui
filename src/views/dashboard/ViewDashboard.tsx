import React, { useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import LayoutDefault from '../../layouts/LayoutDefault';
import Icon from '../../components/Icon';
import { useDocTitle } from '../../routes/Hooks';
import { widgetsById } from '../widgets/widgetCatalogue';
import DashboardCard from './DashboardCard';
import { useDashboard } from './DashboardContext';
import DashboardTools from './DashboardTools';
import { hasSections, Layout, sharedLayout } from './layout';
import SectionHeading from './SectionHeading';
import { useWidgetDrag } from './useWidgetDrag';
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
    const [imported, setImported] = useState<Layout>();
    const preview = imported ?? sharedLayout(search, hash);
    const visible = preview ?? layout;
    const populated = items.length > 0 || hasSections(layout);

    useEffect(() => {
        if (!items.length) setEditing(true);
    }, [items.length]);

    function exitPreview(apply: boolean) {
        if (apply && preview) {
            save(preview);
            setEditing(preview.sections.every(section => !section.widgets.length));
        }
        setImported(undefined);
        if (search || hash) navigate('/dashboard', { replace: true });
    }

    // Keep every form keyed under the same grid when it moves between sections.
    const cards = visible.sections.flatMap((section, index) => {
        const group = section.widgets.map(id => {
            const item = widgetsById.get(id)!;
            return <DashboardCard key={id} item={item} section={index} preview={!!preview}
                handle={handleProps(item)}
                highlight={drag?.item === item ? 'opacity-50' : drag?.target === id ? 'ring-2 ring-sky-500' : ''} />;
        });
        if (hasSections(visible)) {
            group.unshift(<SectionHeading key={`section-${index}-${section.name}`} index={index} section={section}
                preview={!!preview} highlighted={drag?.target === `section-${index}`} />);
        }
        return group;
    });

    return (
        <LayoutDefault loading={false}>
            <div className="bg-gray-50 min-h-screen px-4 md:px-6 pt-6 sm:pt-9 pb-12 font-normal text-gray-800">
                <div className="mx-auto max-w-6xl">
                    {preview ? <h1 className="mb-5 text-2xl sm:text-3xl font-semibold tracking-tight">Dashboard</h1> : (
                        <DashboardTools onImport={setImported}>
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
                        <div className="flex flex-wrap items-center gap-4 mb-5 rounded-lg bg-sky-100 px-4 py-3">
                            <span className="mr-auto">{imported ? 'Imported dashboard preview' : 'Shared dashboard preview'}</span>
                            <button type="button" className="dashboard-link" onClick={() => exitPreview(true)}>
                                {populated ? 'Replace my dashboard' : 'Save as my dashboard'}
                            </button>
                            <button type="button" className="dashboard-link" onClick={() => exitPreview(false)}>Cancel</button>
                        </div>
                    )}
                    {!preview && editing && <>
                        <p className="mb-4 text-gray-600">Choose the widgets you use most.</p>
                        <WidgetPicker close={() => {
                            setEditing(false);
                            pickerButton.current?.focus();
                        }} />
                    </>}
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
