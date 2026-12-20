import React from 'react';
import Icon from '../Icon';
import RecordPositions, { recordType } from './RecordPositions';
import CopyButton from '../form/CopyButton';

type FieldProps = {
    id: string;
    label: string;
    record?: ReturnType<typeof recordType>;
    value: string;
    loading: boolean;
    onChange?: (value: string) => void;
    onRun: () => void;
};

export function WidgetActionLabel({ action }: { action: 'Generate' | 'Validate' }) {
    return (
        <>
            <span className="widget-run-icon hidden"><Icon name={action === 'Generate' ? 'shuffle' : 'verify'} /></span>
            {action}
        </>
    );
}

export default function WidgetField({ id, label, value, loading, onChange, onRun, record }: FieldProps) {
    const output = !onChange;
    return (
        <div>
            <label htmlFor={id} className="block mb-1.5 text-sm text-gray-700">{label}</label>
            <div className={record ? 'flex flex-col gap-2' : 'widget-entry flex items-center gap-2'}>
                <div className="relative min-w-0 grow">
                    {record ? (
                        <textarea id={id} aria-label={label} autoComplete="off" readOnly={output}
                            name={output ? 'txt-generate' : 'txt-validate'} rows={5} spellCheck={false}
                            className={`block w-full rounded-lg border border-gray-300 p-3 font-mono text-sm break-all
                                ${output ? 'bg-gray-50 pr-10' : 'bg-white'}`}
                            value={value} onChange={event => onChange?.(event.target.value)} />
                    ) : (
                        <input id={id} aria-label={label} autoComplete="off" type="text" readOnly={output}
                            name={output ? 'txt-generate' : 'txt-validate'}
                            placeholder={output ? 'Result' : ''}
                            className={`block w-full rounded-lg border border-gray-300 px-3 h-11 text-base text-gray-900
                                ${output ? 'bg-gray-50 pr-10' : 'bg-white'}`}
                            value={value} onChange={event => onChange?.(event.target.value)} />
                    )}
                    {output && value && (
                        <div className="absolute right-1 top-1 flex h-9 items-center">
                            <CopyButton key={value} value={value} icon />
                        </div>
                    )}
                </div>
                {record && value && <RecordPositions format={record} value={value} />}
                <button type="button" data-execute onClick={onRun} disabled={loading} aria-busy={loading}
                    className="inline-flex h-11 min-w-[5.5rem] shrink-0 items-center justify-center rounded-lg bg-sky-700 px-3 sm:px-4 text-sm font-semibold text-white hover:bg-sky-800 disabled:opacity-60">
                    <WidgetActionLabel action={output ? 'Generate' : 'Validate'} />
                </button>
            </div>
        </div>
    );
}
