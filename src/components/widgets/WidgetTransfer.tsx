import React, { createContext, useContext, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Icon from '../Icon';
import { EnumWidgetId as Id } from '../../@types/Widget';

type Target = { id: Id; url: string };
type Transfer = { id: Id; value?: string; option?: string };
type Actions = {
    pairs: Map<Id, Target>;
    show: (id: Id, value?: string, url?: string, option?: string) => void;
    request?: Transfer;
    clear: () => void;
};

const WidgetTransfer = createContext<Actions | null>(null);

export function WidgetTransferProvider({ children, pairs }: { children: React.ReactNode; pairs: Map<Id, Target> }) {
    const navigate = useNavigate();
    const [request, setRequest] = useState<Transfer>();

    // On the dashboard both forms may already be mounted. Keep the value out of URLs and history.
    function show(id: Id, value?: string, url?: string, option?: string) {
        setRequest({ id, value, option });
        const target = document.getElementById('widget-form-' + id);
        if (url && (!target || target.closest('[data-inactive]'))) navigate(url);
    }

    return (
        <WidgetTransfer.Provider value={{ pairs, show, request, clear: () => setRequest(undefined) }}>
            {children}
        </WidgetTransfer.Provider>
    );
}

export function useRequestedWidget() {
    return useContext(WidgetTransfer)?.request?.id;
}

export function useWidgetTarget(id: Id, fill?: (value: string, option?: string) => void) {
    const actions = useContext(WidgetTransfer);
    const formId = 'widget-form-' + id;
    useEffect(() => {
        if (actions?.request?.id !== id) return;
        if (actions.request.value !== undefined) fill?.(actions.request.value, actions.request.option);
        const form = document.getElementById(formId);
        form?.querySelector<HTMLElement>('input:not([readonly]), textarea:not([readonly]), select, [data-execute]')?.focus({ preventScroll: true });
        form?.scrollIntoView?.({ block: 'center' });
        actions.clear();
    }, [actions, id, fill, formId]);
    return formId;
}

export function WidgetSwitch({ id, value, label, option }: { id: Id; value?: string; label?: string; option?: string }) {
    const actions = useContext(WidgetTransfer);
    const target = actions?.pairs.get(id);
    if (!target || !actions) return null;

    return (
        <button type="button" className="inline-flex items-center gap-1.5 text-sm font-medium text-sky-700 hover:underline py-1"
            onClick={() => actions.show(target.id, value || undefined, target.url, option)}>
            <Icon name="switch" size={16} />
            {label ?? (value === undefined ? 'Open generator' : value ? 'Use in validator' : 'Open validator')}
        </button>
    );
}

export function SampleValue({ id, value }: { id: Id; value: string }) {
    const actions = useContext(WidgetTransfer);
    return (
        <button type="button" className="text-left text-sky-700 font-normal hover:underline whitespace-pre-wrap break-all"
            aria-label={`Use ${value} in validator`} title="Use in validator" onClick={() => actions?.show(id, value)}>
            {value}
        </button>
    );
}
