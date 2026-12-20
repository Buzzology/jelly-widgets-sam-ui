import React from 'react';
import { EnumWidgetId } from '../../@types/Widget';
import samples from './widgetSamples.json';
import { SampleValue } from '../../components/widgets/WidgetTransfer';
import Icon from '../../components/Icon';
import CopyButton from '../../components/form/CopyButton';
import ExportSamples from './ExportSamples';
import { copyRows, Sample, sampleValue } from './sampleWorkbook';

function SampleList({ widgetId, label, values, status }: {
    widgetId: EnumWidgetId;
    label: string;
    values: Sample[];
    status?: 'invalid' | 'valid';
}) {
    const title = status ? `${status} ${label}` : label;
    const headingId = `samples-${status ?? 'examples'}`;
    return (
        <section aria-labelledby={headingId} className="col-span-12 md:col-span-6 min-w-0 order-2 md:order-none">
            <h3 id={headingId} className="flex items-center gap-2 text-lg font-semibold pb-3">
                {status && <span className={status === 'valid' ? 'text-green-700' : 'text-red-700'}>
                    <Icon name={status === 'valid' ? 'check' : 'close'} size={20} />
                </span>}
                Sample {title}
            </h3>
            <p className="mb-3 text-sm text-gray-600">
                {status ? `Here are five ${title} for testing.` : `Here are three ${label}. You can generate more using the tool above.`}
            </p>
            <ul className="divide-y divide-gray-100 border-y border-gray-200 break-words text-sm">
                {values.map(sample => {
                    const value = sampleValue(sample);
                    return (
                        <li key={value} className="py-2 text-gray-600">
                            <span className="font-mono whitespace-pre-wrap break-all text-gray-800">{status ? <SampleValue id={widgetId} value={value} /> : <span className="select-all">{value}</span>}</span>
                            {typeof sample !== 'string' && ` (${sample.note})`}
                        </li>
                    );
                })}
            </ul>
            <div className="mt-2 flex min-h-[2.25rem] items-center justify-between gap-x-4 flex-wrap">
                <CopyButton label="Copy all" value={copyRows(values)} />
                {status !== 'invalid' && <ExportSamples ids={[widgetId]} name={label} />}
            </div>
        </section>
    );
}

export default function WidgetSamples({ widgetId }: { widgetId: EnumWidgetId }) {
    const page = samples[widgetId];
    if ('examples' in page) {
        return <SampleList widgetId={widgetId} label={page.label} values={page.examples} />;
    }
    return (
        <>
            <SampleList widgetId={widgetId} label={page.label} values={page.invalid} status="invalid" />
            <SampleList widgetId={widgetId} label={page.label} values={page.valid} status="valid" />
        </>
    );
}
