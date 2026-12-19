import React, { ReactNode, useState } from 'react';
import { EnumWidgetId } from '../../@types/Widget';
import WidgetGenerator from './WidgetGenerator';
import { readPreference, savePreference } from './preferences';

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
    fields?: string[];
    input?: { name: string; label: string };
};

// Options are sent with the same single widget request as the Generate button.
export default function TestNumberGenerator({ widgetId, label, field, details, choice, input, fields }: GeneratorProps) {
    const preferenceKey = `choice.${widgetId}.${choice?.name}`;
    const [selected, setSelected] = useState(() => {
        if (!choice) return '';
        const saved = readPreference(preferenceKey);
        return choice.options.find(([value]) => value === saved)?.[0] ?? choice.options[0][0];
    });
    const [value, setValue] = useState('');
    const [parts, setParts] = useState<string[]>([]);
    const payload = {
        ...(fields && parts.some(Boolean) && { input: fields.map((_, i) => parts[i]?.trim() ?? '').join(' | ') }),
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
                        className="mt-1.5 block w-full h-11 border border-gray-300 rounded-lg bg-white px-3 py-2 text-base"
                        value={selected}
                        onChange={e => {
                            setSelected(e.target.value);
                            savePreference(preferenceKey, e.target.value);
                        }}
                    >
                        {choice.options.map(([key, text]) => <option key={key} value={key}>{text}</option>)}
                    </select>
                </label>
            )}
            {fields?.map((field, index) => (
                <label className="block text-sm text-gray-700 mb-4" key={field}>
                    {field}
                    <input type="text" autoComplete="off"
                        className="mt-1.5 block w-full h-11 border border-gray-300 rounded-lg px-3 py-2 text-base"
                        value={parts[index] ?? ''}
                        onChange={event => setParts(fields.map((_, i) => i === index
                            ? event.target.value.replace(/\|/g, '') : parts[i] ?? ''))} />
                </label>
            ))}
            {input && (
                <label className="block text-sm text-gray-700 mb-4">
                    {input.label}
                    <input
                        type="text"
                        autoComplete="off"
                        className="mt-1.5 block w-full h-11 border border-gray-300 rounded-lg px-3 py-2 text-base"
                        value={value}
                        onChange={e => setValue(e.target.value)}
                    />
                </label>
            )}
        </WidgetGenerator>
    );
}
