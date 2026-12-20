import React from 'react';
import { EnumWidgetId as Id } from '../../@types/Widget';

const aba = [
    [1, 'Type'], [2, 'BSB'], [9, 'Account'], [18, 'Indicator'], [19, 'Code'], [21, 'Amount'],
    [31, 'Account name'], [63, 'Reference'], [81, 'Trace BSB'], [88, 'Trace account'],
    [97, 'Remitter'], [113, 'Withholding tax'], [121, 'Extra characters'],
] as const;

export function recordType(id: Id) {
    if (id === Id.AUSTRALIAN_ABA_RECORD_GENERATOR || id === Id.AUSTRALIAN_ABA_RECORD_VALIDATOR) return 'aba';
    if (id === Id.NEW_ZEALAND_DOMESTIC_PAYMENT_GENERATOR || id === Id.NEW_ZEALAND_DOMESTIC_PAYMENT_VALIDATOR) return 'payment';
    if (id === Id.PASSPORT_MRZ_GENERATOR || id === Id.PASSPORT_MRZ_VALIDATOR) return 'mrz';
}

type Format = NonNullable<ReturnType<typeof recordType>>;

function segments(format: Format, text: string) {
    if (format === 'aba') {
        return aba.flatMap(([start, label], i) => {
            const end = aba[i + 1] ? aba[i + 1][0] - 1 : text.length;
            return start > end ? [] : [{ start, end, label, data: text.slice(start - 1, end) }];
        });
    }
    const delimiter = format === 'mrz' ? '\n' : ',';
    let start = 1;
    return text.split(delimiter).map((part, i) => {
        const label = (format === 'mrz' ? 'Line ' : 'Field ') + (i + 1);
        const end = start + part.length - 1;
        const segment = { start, end, label, data: part };
        start = end + 2;
        return segment;
    });
}

// This view is separate from the original textarea, clipboard and execution payload.
export default function RecordPositions({ format, value }: { format: Format; value: string }) {
    const limit = 256;
    return (
        <details className="min-w-0 text-xs text-gray-600">
            <summary className="cursor-pointer py-1 text-sm font-medium text-sky-700 hover:underline">
                Spaces and positions · {value.length} characters
            </summary>
            <p className="my-2">Columns start at 1. A dot marks a space, → a tab and ↵ a line break.</p>
            {value.length > limit && <p>Showing the first {limit} characters.</p>}
            <dl className="divide-y divide-gray-200 rounded-lg border border-gray-200 bg-gray-50">
                {segments(format, value.slice(0, limit)).map(({ start, end, label, data }) => (
                    <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1 px-2 py-1.5" key={start}>
                        <dt className="font-medium">{label} <span className="tabular-nums text-gray-500">
                            {end < start ? '—' : start === end ? start : start + '–' + end}
                        </span></dt>
                        <dd className="min-w-0 font-mono break-all text-gray-900">
                            {data ? data.replace(/ /g, '·').replace(/\t/g, '→').replace(/\r?\n/g, '↵') : 'Empty'}
                        </dd>
                    </div>
                ))}
            </dl>
        </details>
    );
}
