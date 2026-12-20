import React, { useState } from 'react';
import Icon from '../../components/Icon';
import ActionMenu from './ActionMenu';
import { useDashboard } from './DashboardContext';
import { removeSection, Section, sectionName } from './layout';

export function SectionEditor({ index, close }: { index?: number; close: () => void }) {
    const { layout, save } = useDashboard();
    const [name, setName] = useState(index === undefined ? '' : sectionName(layout.sections[index]));
    const [error, setError] = useState('');

    function submit(event: React.FormEvent) {
        event.preventDefault();
        const title = name.trim();
        if (!title) return setError('Enter a section name.');
        const sections = layout.sections.slice();
        const replaceEmpty = sections.length === 1 && !sections[0].name && !sections[0].widgets.length;
        const target = index ?? (replaceEmpty ? 0 : sections.length);
        if (sections.some((section, i) => i !== target && sectionName(section).toLowerCase() === title.toLowerCase())) {
            return setError('That section name is already in use.');
        }
        sections[target] = { ...sections[target], name: title, widgets: sections[target]?.widgets ?? [] };
        save({ ...layout, sections });
        close();
    }

    return (
        <form onSubmit={submit} className="flex flex-wrap items-center gap-3 text-base">
            <input type="text" autoFocus aria-label="Section name" placeholder="Section name" autoComplete="off"
                className="min-w-0 grow rounded-lg border border-gray-300 px-3 py-2"
                value={name} onChange={e => setName(e.target.value)} />
            <button type="submit" className="dashboard-link">{index === undefined ? 'Create section' : 'Save name'}</button>
            <button type="button" className="text-sm text-gray-600 hover:underline" onClick={close}>Cancel</button>
            {error && <p role="alert" className="w-full text-sm text-red-700">{error}</p>}
        </form>
    );
}

type HeadingProps = { section: Section; index: number; preview: boolean; highlighted: boolean };

export default function SectionHeading({ section, index, preview, highlighted }: HeadingProps) {
    const { layout, save } = useDashboard();
    const [editing, setEditing] = useState(false);
    const name = sectionName(section);

    function toggle() {
        const sections = layout.sections.slice();
        sections[index] = { ...section };
        if (section.collapsed) delete sections[index].collapsed;
        else sections[index].collapsed = true;
        save({ ...layout, sections });
    }

    function move(to: number) {
        const sections = layout.sections.slice();
        sections.splice(to, 0, ...sections.splice(index, 1));
        save({ ...layout, sections });
    }

    return (
        <div data-drop-section={`section-${index}`}
            className={`dashboard-section ${highlighted ? 'ring-2 ring-sky-500 bg-sky-50' : ''}`}>
            {editing && !preview ? <SectionEditor index={index} close={() => setEditing(false)} /> : (
                <div className="flex items-center gap-2">
                    <h2 className="min-w-0 break-words text-slate-900">
                        {preview ? name : (
                            <button type="button" className="flex max-w-full items-center gap-2 py-1 text-left hover:text-sky-700"
                                aria-expanded={!section.collapsed} onClick={toggle}>
                                <span className={`text-slate-500 ${section.collapsed ? '' : 'rotate-90'}`}><Icon name="next" size={18} /></span>
                                <span className="min-w-0 break-words">{name}</span>
                            </button>
                        )}
                    </h2>
                    <span className="ml-1 mr-auto mt-1 shrink-0 text-[13px] tabular-nums text-slate-500">
                        {section.widgets.length} {section.widgets.length === 1 ? 'widget' : 'widgets'}
                    </span>
                    {!preview && (
                        <ActionMenu label={`Manage section ${name}`}>
                            {close => <>
                                <button type="button" aria-label={`Rename ${name}`} onClick={() => setEditing(true)}>
                                    <Icon name="edit" /> Rename section
                                </button>
                                {layout.sections.length > 1 && <>
                                    <button type="button" aria-label={`Move section ${name} earlier`} disabled={index === 0}
                                        onClick={() => { move(index - 1); close(); }}>
                                        <Icon name="up" /> Move earlier
                                    </button>
                                    <button type="button" aria-label={`Move section ${name} later`} disabled={index === layout.sections.length - 1}
                                        onClick={() => { move(index + 1); close(); }}>
                                        <Icon name="down" /> Move later
                                    </button>
                                </>}
                                <button type="button" aria-label={`Remove section ${name}`} className="text-red-700"
                                    title="Keep all widgets" onClick={() => save(removeSection(layout, index))}>
                                    <Icon name="close" /> Remove section
                                </button>
                            </>}
                        </ActionMenu>
                    )}
                </div>
            )}
            {!section.widgets.length && !preview && !section.collapsed && (
                <p className="mt-2 rounded-lg border border-dashed border-gray-300 p-4 text-center text-sm text-gray-500">
                    Drop widgets here
                </p>
            )}
        </div>
    );
}
