import React, { ReactNode, useState } from 'react';
import generatorCases from './generatorCases.json';
import CopyButton, { GeneratedDetail } from '../form/CopyButton';
import WidgetField from './WidgetField';
import { useWidgetTarget, WidgetSwitch } from './WidgetTransfer';
import { EnumWidgetId } from '../../@types/Widget';
import { IGenericExecuteBatchRequestItemPayload, WidgetExecuteBatchResponseItem } from '../../@types/WidgetExecuteBatch';
import { useWidgetExecutor } from '../widgetExecutions/Hooks';
import WidgetWrapper from './WidgetWrapper';

const cases: Partial<Record<EnumWidgetId, string[]>> = generatorCases;
const caseNames: Record<string, string> = {
    short: 'Too short', long: 'Too long', checksum: 'Incorrect checksum', characters: 'Invalid character',
    licenceLength: 'Licence number too long', cardLength: 'Card number too short', state: 'Unknown state',
    cardMissing: 'Missing card number', swapped: 'Swapped licence and card', date: 'Invalid date',
    versionLength: 'Version too short', versionCharacters: 'Letter in version', zero: 'Zero',
    documentCheck: 'Wrong document check digit', birthCheck: 'Wrong birth date check digit',
    expiryCheck: 'Wrong expiry date check digit', version: 'Invalid version',
    prefix: 'Invalid prefix', period: 'Invalid period', amount: 'Zero amount',
    tax: 'Incorrect GST', total: 'Amounts do not reconcile', mismatch: 'Mismatched values',
};

interface IWidgetGeneratorProps {
    widgetId: EnumWidgetId;
    labelText: string;
    children?: ReactNode;
    payload?: IGenericExecuteBatchRequestItemPayload;
    getGeneratedValue: (batchItem?: WidgetExecuteBatchResponseItem) => string;
    getAdditionalInfoNodes: (batchItem?: WidgetExecuteBatchResponseItem) => ReactNode;
}


export default function WidgetGenerator({
    widgetId,
    labelText,
    children,
    payload,
    getGeneratedValue,
    getAdditionalInfoNodes,
}: IWidgetGeneratorProps) {
    const { Execute, Loading, BatchItems } = useWidgetExecutor();
    const formId = useWidgetTarget(widgetId);
    const batchItem = BatchItems?.[0];
    const currentDisplayValue = String(getGeneratedValue(batchItem) ?? '');
    const [testCase, setTestCase] = useState('');
    const data = batchItem?.data;
    const pair = data?.abn && data.acn;
    const nzVersion = widgetId === EnumWidgetId.NEW_ZEALAND_DRIVER_LICENCE_GENERATOR && data?.version;
    const stateRecord = [EnumWidgetId.AUSTRALIAN_DRIVER_LICENCE_GENERATOR, EnumWidgetId.AUSTRALIAN_REGISTRATION_GENERATOR,
        EnumWidgetId.AUSTRALIAN_POSTCODE_GENERATOR].includes(widgetId);
    const [, identifier, card] = stateRecord ? currentDisplayValue.split(' | ') : [];
    function description(key: string) {
        if (key === 'mismatch' && (widgetId === EnumWidgetId.AUSTRALIAN_BUSINESS_NUMBER_GENERATOR ||
            widgetId === EnumWidgetId.AUSTRALIAN_COMPANY_PAIR_GENERATOR)) return 'Mismatched ACN';
        if (key === 'checksum' && widgetId === EnumWidgetId.UK_VAT_NUMBER_GENERATOR) return 'Invalid checksum or range';
        return caseNames[key];
    }
    const additionalDisplayInfo = data?.testCase ? <>
        <span className="text-amber-800 font-medium">Invalid · {description(data.testCase)}</span>
        {pair && <div>ACN <strong>{data.acn}</strong> <CopyButton value={data.acn} label="Copy ACN" /></div>}
    </> : getAdditionalInfoNodes(batchItem);

    return (
        <WidgetWrapper>
            <div id={formId}>
                {children}
                <WidgetField id={formId + '-output'} label={labelText} value={currentDisplayValue}
                    record={widgetId === EnumWidgetId.PASSPORT_MRZ_GENERATOR || widgetId === EnumWidgetId.AUSTRALIAN_ABA_RECORD_GENERATOR || widgetId === EnumWidgetId.NEW_ZEALAND_DOMESTIC_PAYMENT_GENERATOR}
                    loading={Loading} onRun={() => Execute(widgetId, testCase ? { ...payload, testCase } : payload)} />
                {identifier && <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm text-gray-700">
                    <span><GeneratedDetail value={identifier} label={widgetId === EnumWidgetId.AUSTRALIAN_DRIVER_LICENCE_GENERATOR ? 'Copy licence' : 'Copy number'} /></span>
                    {card && <span><GeneratedDetail value={card} label="Copy card" /></span>}
                </div>}
                <div className="widget-actions">
                    <WidgetSwitch id={pair ? EnumWidgetId.AUSTRALIAN_COMPANY_PAIR_GENERATOR : widgetId}
                        value={pair ? `${data.abn} | ${data.acn}` : nzVersion ? currentDisplayValue + '-' + nzVersion : currentDisplayValue} option={data?.option} />
                    <select className="max-w-full min-w-0 rounded-md border border-gray-200 bg-white px-2 py-1.5 text-sm text-gray-700"
                        aria-label="Test case" value={testCase} onChange={event => setTestCase(event.target.value)}>
                        <option value="">Generate valid</option>
                        <optgroup label="Generate invalid">
                            {cases[widgetId]?.map(key => <option key={key} value={key}>{description(key)}</option>)}
                        </optgroup>
                    </select>
                </div>

                <div aria-live="polite" data-empty={!additionalDisplayInfo && !batchItem?.messages?.length}
                    className="widget-info">
                    {
                        batchItem?.messages?.length && !currentDisplayValue ? (
                            <div className="text-red-700 text-sm">{batchItem.messages.map(m => m.message).join(' ')}</div>
                        ) : additionalDisplayInfo ? (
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
