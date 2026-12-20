import React, { useEffect, useState } from 'react';
import Icon from '../Icon';

export function GeneratedDetail({ value, label }: { value: string; label: string }) {
    if (!value) return null;
    return (
        <>
            <strong className="select-all">{value}</strong>{' '}
            <CopyButton key={value} value={value} label={label} />
        </>
    );
}

export default function CopyButton({ value, label = 'Copy', icon = false }: { value: string; label?: string; icon?: boolean }) {
    const [status, setStatus] = useState<'ready' | 'copied' | 'manual'>('ready');

    useEffect(() => {
        if (status !== 'copied') return;
        const timeout = window.setTimeout(() => setStatus('ready'), 1800);
        return () => window.clearTimeout(timeout);
    }, [status]);

    async function copy() {
        try {
            await navigator.clipboard.writeText(value);
            setStatus('copied');
        } catch {
            setStatus('manual');
        }
    }

    if (status === 'manual') {
        if (value.includes('\n')) {
            return <textarea readOnly value={value} aria-label="Select to copy" className="block w-full rounded border p-2 font-mono text-sm"
                ref={field => field?.select()} onBlur={() => setStatus('ready')} />;
        }
        return (
            <input readOnly value={value} aria-label="Select to copy" className="max-w-full w-36 rounded border px-2 py-1 text-sm"
                ref={input => input?.select()} onBlur={() => setStatus('ready')} />
        );
    }

    const copied = status === 'copied';
    return (
        <button type="button" onClick={copy} aria-live="polite" title={label} aria-label={copied ? 'Copied' : label}
            className={icon ? 'relative grid place-items-center w-9 h-9 text-sky-700 rounded-md hover:bg-sky-100'
                : 'text-sm font-semibold text-sky-700 hover:underline py-1'}>
            {icon ? <>
                <Icon name={copied ? 'check' : 'copy'} />
                {copied && <span className="absolute bottom-full mb-1 rounded bg-gray-800 text-white text-xs px-2 py-1">Copied</span>}
            </> : copied ? 'Copied' : label}
        </button>
    );
}
