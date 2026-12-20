import React from 'react';
import { Link } from 'react-router-dom';
import Icon from '../../components/Icon';
import { Widget } from '../widgets/widgetCatalogue';
import ActionMenu from './ActionMenu';
import WidgetMeta from './WidgetMeta';
import { useDashboard } from './DashboardContext';
import { moveWidget, sectionName } from './layout';

type CardProps = {
    item: Widget;
    section: number;
    preview: boolean;
    highlight: string;
    collapsed?: boolean;
    inactive?: boolean;
    handle: React.HTMLAttributes<HTMLDivElement>;
};

export default function DashboardCard({ item, section, preview, handle, highlight, collapsed, inactive }: CardProps) {
    const { items, layout, move, save, toggle } = useDashboard();
    const index = items.indexOf(item);
    const draggable = !preview && (items.length > 1 || layout.sections.length > 1);

    return (
        <article hidden={collapsed || inactive} data-inactive={inactive || undefined} data-widget-id={item.id} aria-label={item.title}
            data-action={item.action} className={`dashboard-card ${highlight}`}>
            <div className="dashboard-card-header">
                <div className="min-w-0 grow">
                    <h3 className="break-words">
                        <Link to={item.url} className="hover:text-sky-700 hover:underline">{item.title}</Link>
                    </h3>
                    <WidgetMeta item={item} />
                </div>
                {draggable && (
                    <div {...handle} aria-hidden="true" title="Drag to rearrange"
                        className="dashboard-control touch-none cursor-grab active:cursor-grabbing select-none text-slate-400">
                        <Icon name="drag" size={21} />
                    </div>
                )}
                {!preview && (
                    <ActionMenu label={`Manage ${item.title}`}>
                        {close => <>
                            {items.length > 1 && <>
                                <button type="button" aria-label={`Move ${item.title} earlier`} disabled={index === 0}
                                    onClick={() => { move(index, index - 1); close(); }}>
                                    <Icon name="up" /> Move earlier
                                </button>
                                <button type="button" aria-label={`Move ${item.title} later`} disabled={index === items.length - 1}
                                    onClick={() => { move(index, index + 1); close(); }}>
                                    <Icon name="down" /> Move later
                                </button>
                            </>}
                            {layout.sections.length > 1 && (
                                <select aria-label={`Move ${item.title} to section`} value=""
                                    onChange={event => { save(moveWidget(layout, item.id, Number(event.target.value))); close(); }}>
                                    <option disabled value="">Move to section…</option>
                                    {layout.sections.map((group, i) => i !== section && (
                                        <option key={i} value={i}>{sectionName(group)}</option>
                                    ))}
                                </select>
                            )}
                            <button type="button" className="text-red-700" aria-label={`Remove ${item.title}`} onClick={() => toggle(item)}>
                                <Icon name="close" /> Remove widget
                            </button>
                        </>}
                    </ActionMenu>
                )}
            </div>
            {item.form}
        </article>
    );
}
