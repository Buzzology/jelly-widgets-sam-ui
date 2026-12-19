import { PointerEvent, useEffect, useState } from 'react';
import { Widget } from '../widgets/widgetCatalogue';
import { useDashboard } from './DashboardContext';
import { moveWidget } from './layout';

type Drag = {
    item: Widget;
    x: number;
    y: number;
    target?: string;
};

function position(item: Widget, x: number, y: number): Drag {
    const element = document.elementFromPoint(x, y)?.closest<HTMLElement>('[data-widget-id], [data-drop-section]');
    const target = element?.dataset.widgetId ?? element?.dataset.dropSection;
    return { item, x, y, target };
}

export function useWidgetDrag() {
    const { items, move, layout, save } = useDashboard();
    const [drag, setDrag] = useState<Drag>();

    useEffect(() => {
        if (!drag) return;
        function cancel(event: KeyboardEvent) {
            if (event.key === 'Escape') setDrag(undefined);
        }
        window.addEventListener('keydown', cancel);
        // Keep distant rows reachable when dragging by touch.
        const { item, x, y } = drag;
        const step = y < 60 ? -12 : y > window.innerHeight - 60 ? 12 : 0;
        const timer = step && window.setInterval(() => {
            window.scrollBy(0, step);
            const next = position(item, x, y);
            if (next.target !== drag.target) setDrag(next);
        }, 16);
        return () => {
            window.removeEventListener('keydown', cancel);
            window.clearInterval(timer);
        };
    }, [drag]);

    function handleProps(item: Widget) {
        return {
            onPointerDown(event: PointerEvent) {
                if (event.button !== 0 || !event.isPrimary) return;
                event.currentTarget.setPointerCapture(event.pointerId);
                setDrag(position(item, event.clientX, event.clientY));
            },
            onPointerMove(event: PointerEvent) {
                if (drag?.item === item && event.isPrimary) {
                    setDrag(position(item, event.clientX, event.clientY));
                }
            },
            onPointerUp(event: PointerEvent) {
                if (drag?.item !== item || !event.isPrimary) return;
                const { target } = position(item, event.clientX, event.clientY);
                if (target?.startsWith('section-')) {
                    save(moveWidget(layout, item.id, Number(target.slice('section-'.length))));
                } else {
                    move(items.indexOf(item), items.findIndex(widget => widget.id === target));
                }
                setDrag(undefined);
            },
            onLostPointerCapture() {
                setDrag(undefined);
            },
        };
    }

    return { drag, handleProps };
}
