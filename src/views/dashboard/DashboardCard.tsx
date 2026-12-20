import React from 'react';
import { Link } from 'react-router-dom';
import Icon from '../../components/Icon';
import { Widget } from '../widgets/widgetCatalogue';
import ActionMenu from './ActionMenu';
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
    const generates = item.action === 'generate';
    const draggable = !preview && (items.length > 1 || layout.sections.length > 1);

    return (
        <article hidden={collapsed || inactive} data-inactive={inactive || undefined} data-widget-id={item.id} aria-label={item.title}
            className={`dashboard-card min-w-0 rounded-xl border border-gray-200 bg-white shadow-sm ${highlight}`}>
            <div className="dashboard-card-header">
                {draggable && (
                    <div {...handle} aria-hidden="true" title="Drag to rearrange"
                        className="touch-none shrink-0 cursor-grab active:cursor-grabbing select-none py-2 px-1 text-gray-400 hover:text-sky-700">
                        <Icon name="drag" size={21} />
                    </div>
                )}
                <span className={generates ? 'dashboard-symbol' : 'dashboard-symbol dashboard-validate'}>
                    <Icon name={generates ? 'generate' : 'validate'} size={18} />
                </span>
                <div className="min-w-0 grow">
                    <h3 className="font-semibold leading-snug break-words text-gray-900">
                        <Link to={item.url} className="hover:text-sky-700 hover:underline">{item.title}</Link>
                    </h3>
                    <p className="mt-0.5 text-xs text-gray-500">{item.country || item.region}</p>
                </div>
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
