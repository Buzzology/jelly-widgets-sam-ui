import React, { ReactNode } from 'react';
import { EnumWidgetId } from '../../@types/Widget';
import WidgetValidator from './WidgetValidator';

type ValidatorProps = {
    widgetId: EnumWidgetId;
    label: string;
    field: string;
    fields?: string[];
    rules?: [string, string][];
    details: (data: Record<string, string | boolean>) => ReactNode;
};

export default function TestNumberValidator({ widgetId, label, field, details, fields, rules }: ValidatorProps) {
    return (
        <WidgetValidator
            widgetId={widgetId}
            labelText={label}
            fields={fields}
            rules={rules}
            prepareExecutePayload={value => ({ [field]: value })}
            getAdditionalInfoNodes={item => {
                if (!item) return null;
                if (item.data?.valid) {
                    return <div className="text-green-700">{details(item.data)}</div>;
                }
                return (
                    <div className="text-red-700">
                        {item.messages.map(m => m.message).join(' ') || 'Unable to validate this value.'}
                    </div>
                );
            }}
        />
    );
}
