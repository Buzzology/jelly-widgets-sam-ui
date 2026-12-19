import React, { ReactNode } from 'react';
import WidgetField from './WidgetField';
import { useWidgetTarget, WidgetSwitch } from './WidgetTransfer';
import { EnumWidgetId } from '../../@types/Widget';
import { IGenericExecuteBatchRequestItemPayload, WidgetExecuteBatchResponseItem } from '../../@types/WidgetExecuteBatch';
import { useWidgetExecutor } from '../widgetExecutions/Hooks';
import WidgetWrapper from './WidgetWrapper';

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
    const additionalDisplayInfo = getAdditionalInfoNodes(batchItem);

    return (
        <WidgetWrapper>
            <div id={formId}>
                {children}
                <WidgetField id={formId + '-output'} label={labelText} value={currentDisplayValue}
                    loading={Loading} onRun={() => Execute(widgetId, payload)} />
                <div className="widget-actions">
                    <WidgetSwitch id={widgetId} value={currentDisplayValue}
                        label={widgetId === EnumWidgetId.AUSTRALIAN_COMPANY_PAIR_GENERATOR ? 'Open ABN validator' : undefined} />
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
