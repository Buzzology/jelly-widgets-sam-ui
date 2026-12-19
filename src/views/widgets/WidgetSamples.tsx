import React from 'react';
import { EnumWidgetId } from '../../@types/Widget';
import samples from './widgetSamples.json';

type Sample = string | { value: string; note: string };

function SampleList({ label, values, status }: {
    label: string;
    values: Sample[];
    status?: 'invalid' | 'valid';
}) {
    const title = status ? `${status} ${label}` : label;
    return (
        <section className="col-span-12 md:col-span-6 min-w-0">
            <h3 className="text-2xl pb-4">Sample {title}</h3>
            <p>{status ? `Here are five ${title} for testing.` : `Here are three ${label}. You can generate more using the tool above.`}</p>
            <ul className="pl-8 pt-4 list-disc break-words">
                {values.map(sample => {
                    const value = typeof sample === 'string' ? sample : sample.value;
                    return (
                        <li key={value}>
                            <span className="select-all">{value}</span>
                            {typeof sample !== 'string' && ` (${sample.note})`}
                        </li>
                    );
                })}
            </ul>
        </section>
    );
}

export default function WidgetSamples({ widgetId }: { widgetId: EnumWidgetId }) {
    const page = samples[widgetId];
    if ('examples' in page) {
        return <SampleList label={page.label} values={page.examples} />;
    }
    return (
        <>
            <SampleList label={page.label} values={page.invalid} status="invalid" />
            <SampleList label={page.label} values={page.valid} status="valid" />
        </>
    );
}
