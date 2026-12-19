import React, { createContext, useContext, useEffect, useState } from 'react';
import { EnumWidgetId } from '../../@types/Widget';
import Icon from '../../components/Icon';
import { savePreference } from '../../components/widgets/preferences';
import { Widget, widgetsById } from '../widgets/widgetCatalogue';
import { dashboardKey, hasSections, Layout, loadLayout, moveWidget } from './layout';

type Dashboard = {
    layout: Layout;
    save: (layout: Layout) => void;
    items: Widget[];
    toggle: (widget: Widget, section?: number) => void;
    move: (from: number, to: number) => void;
    storageFailed: boolean;
};

const DashboardContext = createContext<Dashboard | null>(null);

export function DashboardProvider({ children }: { children: React.ReactNode }) {
    const [layout, setLayout] = useState(loadLayout);
    const [storageFailed, setStorageFailed] = useState(false);
    const items = layout.sections.flatMap(section => section.widgets.map(id => widgetsById.get(id)!));

    useEffect(() => {
        function sync(event: StorageEvent) {
            if (event.key === 'testerwidgets.' + dashboardKey || event.key === null) setLayout(loadLayout());
        }
        window.addEventListener('storage', sync);
        return () => window.removeEventListener('storage', sync);
    }, []);

    function save(next: Layout) {
        setLayout(next);
        const data = hasSections(next) || next.compact ? next : next.sections[0].widgets;
        setStorageFailed(!savePreference(dashboardKey, data));
    }

    function toggle(widget: Widget, section = 0) {
        if (!items.includes(widget)) {
            save(moveWidget(layout, widget.id, section));
            return;
        }
        save({ ...layout, sections: layout.sections.map(group => ({
            ...group, widgets: group.widgets.filter(id => id !== widget.id),
        })) });
    }

    function move(from: number, to: number) {
        if (from === to || !items[from] || !items[to]) return;
        const target = items[to].id;
        const section = layout.sections.findIndex(group => group.widgets.includes(target));
        const position = layout.sections[section].widgets.indexOf(target);
        const crossingForward = from < to && !layout.sections[section].widgets.includes(items[from].id);
        save(moveWidget(layout, items[from].id, section, position + Number(crossingForward)));
    }

    return (
        <DashboardContext.Provider value={{ layout, save, items, toggle, move, storageFailed }}>
            {children}
        </DashboardContext.Provider>
    );
}

export function useDashboard() {
    const dashboard = useContext(DashboardContext);
    if (!dashboard) throw new Error('DashboardProvider is missing');
    return dashboard;
}

export function DashboardToggle({ id }: { id: string }) {
    const { items, toggle } = useDashboard();
    const widget = widgetsById.get(id as EnumWidgetId);
    if (!widget) return null;

    return (
        <button type="button" className="dashboard-secondary" onClick={() => toggle(widget)}>
            <Icon name={items.includes(widget) ? 'check' : 'add'} />
            {items.includes(widget) ? 'Remove from dashboard' : 'Add to dashboard'}
        </button>
    );
}
