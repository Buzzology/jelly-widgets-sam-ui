import React, { ReactNode, useState } from 'react';
import { EnumWidgetId } from '../../@types/Widget';
import WidgetGenerator from './WidgetGenerator';

type GeneratorProps = {
    widgetId: EnumWidgetId;
    label: string;
    field: string;
    details: (data: Record<string, string>) => ReactNode;
    choice?: {
        name: string;
        label: string;
        options: [string, string][];
    };
    input?: { name: string; label: string };
};

// Options are sent with the same single widget request as the Generate button.
export default function TestNumberGenerator({ widgetId, label, field, details, choice, input }: GeneratorProps) {
    const [selected, setSelected] = useState(choice?.options[0][0] ?? '');
    const [value, setValue] = useState('');
    const payload = {
        ...(choice && { [choice.name]: selected }),
        ...(input && { [input.name]: value.trim() }),
    };

    return (
        <WidgetGenerator
            widgetId={widgetId}
            labelText={label}
            payload={payload}
            getGeneratedValue={item => item?.data?.[field] ?? ''}
            getAdditionalInfoNodes={item => item?.data?.[field] ? details(item.data) : null}
        >
            {choice && (
                <label className="block text-sm text-gray-700 mb-4">
                    {choice.label}
                    <select
                        className="mt-1 block w-full border border-sky-200 rounded-lg bg-white px-3 py-2 text-base"
                        value={selected}
                        onChange={e => setSelected(e.target.value)}
                    >
                        {choice.options.map(([key, text]) => <option key={key} value={key}>{text}</option>)}
                    </select>
                </label>
            )}
            {input && (
                <label className="block text-sm text-gray-700 mb-4">
                    {input.label}
                    <input
                        type="text"
                        autoComplete="off"
                        className="mt-1 block w-full border border-sky-200 rounded-lg px-3 py-2 text-base"
                        value={value}
                        onChange={e => setValue(e.target.value)}
                    />
                </label>
            )}
        </WidgetGenerator>
    );
}
