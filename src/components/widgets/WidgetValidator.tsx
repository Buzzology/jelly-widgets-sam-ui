import React, { ReactNode, useCallback, useState } from 'react';
import { useWidgetTarget, WidgetSwitch } from './WidgetTransfer';
import { EnumWidgetId } from '../../@types/Widget';
import { IGenericExecuteBatchRequestItemPayload, WidgetExecuteBatchResponseItem } from '../../@types/WidgetExecuteBatch';
import WidgetField from './WidgetField';
import { useWidgetExecutor } from '../widgetExecutions/Hooks';
import WidgetWrapper from './WidgetWrapper';

interface IWidgetValidatorProps {
    widgetId: EnumWidgetId;
    labelText: string;
    getAdditionalInfoNodes: (batchItem?: WidgetExecuteBatchResponseItem) => ReactNode;
    prepareExecutePayload: (inputValue?: string) => IGenericExecuteBatchRequestItemPayload;
}


export default function WidgetValidator({
    widgetId,
    labelText,
    getAdditionalInfoNodes,
    prepareExecutePayload,
 }: IWidgetValidatorProps) {
    const { Execute, Loading, BatchItems } = useWidgetExecutor();
    const [currentInputValue, setCurrentInputValue] = useState('');
    const [submitted, setSubmitted] = useState(false);
    const fill = useCallback((value: string) => {
        setCurrentInputValue(value);
        setSubmitted(false);
    }, []);
    const formId = useWidgetTarget(widgetId, fill);

    function validate() {
        setSubmitted(true);
        Execute(widgetId, prepareExecutePayload(currentInputValue));
    }

    const batchItem = submitted && !Loading ? BatchItems?.[0] : undefined;
    const additionalDisplayInfo = getAdditionalInfoNodes(batchItem);

    return (
        <WidgetWrapper>
            <div id={formId}>
                <WidgetField id={formId + '-input'} label={labelText} value={currentInputValue}
                    loading={Loading} onChange={fill} onRun={validate} />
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
