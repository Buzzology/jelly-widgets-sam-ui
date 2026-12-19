import React, { ReactNode, useCallback, useState } from 'react';
import { useWidgetTarget, WidgetSwitch } from './WidgetTransfer';
import { EnumWidgetId } from '../../@types/Widget';
import { IGenericExecuteBatchRequestItemPayload, WidgetExecuteBatchResponseItem } from '../../@types/WidgetExecuteBatch';
import WidgetField from './WidgetField';
import { useWidgetExecutor } from '../widgetExecutions/Hooks';
import WidgetWrapper from './WidgetWrapper';

const fieldChoices: Record<string, string[]> = {
    'State or territory': ['NSW', 'VIC', 'QLD', 'ACT', 'NT', 'SA', 'TAS', 'WA'],
    Basis: ['AU net', 'AU gross', 'NZ net', 'NZ gross'],
    Country: ['AU', 'NZ'],
};

interface IWidgetValidatorProps {
    widgetId: EnumWidgetId;
    labelText: string;
    fields?: string[];
    rules?: [string, string][];
    getAdditionalInfoNodes: (batchItem?: WidgetExecuteBatchResponseItem) => ReactNode;
    prepareExecutePayload: (inputValue?: string) => IGenericExecuteBatchRequestItemPayload;
}


export default function WidgetValidator({
    widgetId,
    labelText,
    fields,
    rules,
    getAdditionalInfoNodes,
    prepareExecutePayload,
 }: IWidgetValidatorProps) {
    const { Execute, Loading, BatchItems } = useWidgetExecutor();
    const [currentInputValue, setCurrentInputValue] = useState('');
    const [submitted, setSubmitted] = useState(false);
    const [rule, setRule] = useState(rules?.[0][0]);
    const fill = useCallback((value: string, option?: string) => {
        if (rules) setRule(option ?? rules[0][0]);
        setCurrentInputValue(value);
        setSubmitted(false);
    }, [rules]);
    const formId = useWidgetTarget(widgetId, fill);

    function validate() {
        setSubmitted(true);
        const payload = prepareExecutePayload(currentInputValue);
        Execute(widgetId, rules ? { ...payload, option: rule } : payload);
    }

    const values = currentInputValue.split(' | ');
    function updatePart(index: number, value: string) {
        if (!fields) return;
        setCurrentInputValue(fields.map((_, i) => i === index ? value.replace(/\|/g, '') : values[i] ?? '').join(' | '));
        setSubmitted(false);
    }
    const batchItem = submitted && !Loading ? BatchItems?.[0] : undefined;
    const additionalDisplayInfo = getAdditionalInfoNodes(batchItem);

    return (
        <WidgetWrapper>
            <div id={formId}>
                {rules && <label className="block text-sm text-gray-700 mb-3">{widgetId === EnumWidgetId.VIN_VALIDATOR ? 'VIN rule' : 'Check-digit rule'}
                    <select className="block mt-1 w-full rounded-lg border border-gray-300 bg-white h-11 px-3 text-base"
                        value={rule} onChange={event => { setRule(event.target.value); setSubmitted(false); }}>
                        {rules.map(([key, text]) => <option key={key} value={key}>{text}</option>)}
                    </select>
                </label>}
                {fields ? <>
                    {fields.map((field, i) => (
                        <label key={field} className="block text-sm text-gray-700 mb-3">{field}
                            {fieldChoices[field] ? (
                                <select className="block mt-1 w-full rounded-lg border border-gray-300 bg-white h-11 px-3 text-base"
                                    value={values[i] ?? ''} onChange={event => updatePart(i, event.target.value)}>
                                    <option value="">Choose {field.toLowerCase()}</option>
                                    {values[i] && !fieldChoices[field].includes(values[i]) && <option>{values[i]}</option>}
                                    {fieldChoices[field].map(code => <option key={code}>{code}</option>)}
                                </select>
                            ) : (
                                <input type="text" autoComplete="off" className="block mt-1 w-full rounded-lg border border-gray-300 h-11 px-3 text-base"
                                    value={values[i] ?? ''} onChange={event => updatePart(i, event.target.value)} />
                            )}
                        </label>
                    ))}
                    <button type="button" onClick={validate} disabled={Loading} aria-busy={Loading}
                        className="rounded-lg bg-sky-700 px-4 h-11 text-sm font-semibold text-white hover:bg-sky-800 disabled:opacity-60">
                        Validate
                    </button>
                </> : (
                    <WidgetField id={formId + '-input'} label={labelText} value={currentInputValue}
                        record={widgetId === EnumWidgetId.PASSPORT_MRZ_VALIDATOR || widgetId === EnumWidgetId.AUSTRALIAN_ABA_RECORD_VALIDATOR || widgetId === EnumWidgetId.NEW_ZEALAND_DOMESTIC_PAYMENT_VALIDATOR}
                        loading={Loading} onChange={value => fill(value, rule)} onRun={validate} />
                )}
                <div className="widget-actions">
                    <WidgetSwitch id={widgetId} />
                </div>

                <div aria-live="polite" data-empty={!additionalDisplayInfo}
                    className="widget-info">
                    {
                        additionalDisplayInfo ? (
                            <div className="text-gray-500 text-sm">
                                {additionalDisplayInfo}
                            </div>
                        ) : (
                            <div className="text-gray-400 text-xs text-center">No additional info</div>
                        )
                    }
                </div>
            </div>
        </WidgetWrapper>
    );
}
