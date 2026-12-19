import React, { useEffect, useRef, useState } from 'react';
import Icon from '../../components/Icon';

type MenuProps = {
    label: string;
    trigger?: React.ReactNode;
    children: (close: () => void) => React.ReactNode;
};

export default function ActionMenu({ label, trigger, children }: MenuProps) {
    const [open, setOpen] = useState(false);
    const [above, setAbove] = useState(false);
    const wrapper = useRef<HTMLDivElement>(null);
    const button = useRef<HTMLButtonElement>(null);

    useEffect(() => {
        if (!open) return;
        function outside(event: Event) {
            if (!wrapper.current?.contains(event.target as Node)) setOpen(false);
        }
        document.addEventListener('pointerdown', outside);
        document.addEventListener('focusin', outside);
        return () => {
            document.removeEventListener('pointerdown', outside);
            document.removeEventListener('focusin', outside);
        };
    }, [open]);

    function close() {
        setOpen(false);
        button.current?.focus();
    }

    return (
        <div ref={wrapper} className="relative shrink-0" onKeyDown={e => { if (e.key === 'Escape') close(); }}>
            <button ref={button} type="button" aria-label={label} aria-expanded={open}
                className={trigger ? 'dashboard-secondary' : 'dashboard-control'} title={label}
                onClick={e => {
                    const rect = e.currentTarget.getBoundingClientRect();
                    setAbove(rect.top > 245 && window.innerHeight - rect.bottom < 240);
                    setOpen(!open);
                }}>
                {trigger || <Icon name="more" size={20} />}
            </button>
            {open && (
                <div className={`dashboard-menu ${above ? 'bottom-full mb-1' : 'top-full mt-1'}`}
                    role="group" aria-label={label}>
                    {children(close)}
                </div>
            )}
        </div>
    );
}
