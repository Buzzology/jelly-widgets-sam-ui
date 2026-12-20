import React from 'react';

const paths = {
    grid: 'M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z',
    list: 'M4 5h.5 M4 12h.5 M4 19h.5 M9 5h11 M9 12h11 M9 19h11',
    add: 'M5 12h14 M12 5v14',
    payroll: 'M3 8h18v12H3z M7 8V4h10v4 M3 13h18 M10 13v2h4v-2',
    person: 'M14 8a4 4 0 1 1-8 0 4 4 0 0 1 8 0 M3 20a7 7 0 0 1 13-3 M16 11l2 2 4-5',
    business: 'M3 21h18 M5 21V4h10v17 M15 10h4v11 M8 8h4 M8 12h4 M8 16h4',
    banking: 'M2 9l10-6 10 6H2z M5 12v6m5-6v6m4-6v6m5-6v6 M3 21h18',
    globe: 'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0 M2 12h20 M12 2c-5 5-5 15 0 20 5-5 5-15 0-20Z',
    shuffle: 'M3 6h2c6 0 7 12 13 12h3m-3-3 3 3-3 3 M3 18h2c2 0 3.5-1.4 5-3.5M14 9.5C15.5 7.4 17 6 19 6h2m-3-3 3 3-3 3',
    verify: 'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0 M7.5 12l3 3 6-6',
    section: 'M3 4h18v5H3z M3 15h7 M3 20h7 M17 14v7 M13.5 17.5h7',
    check: 'M4 12l5 5L20 6',
    copy: 'M9 9h11v12H9z M15 5V3H4v12h1',
    share: 'M12 15V3 M7 8l5-5 5 5 M5 12H3v9h18v-9h-2',
    down: 'M12 4v16 M5 13l7 7 7-7',
    up: 'M12 20V4 M5 11l7-7 7 7',
    edit: 'M4 16L16 4l4 4L8 20l-5 1z M13 7l4 4',
    close: 'M6 6l12 12 M6 18L18 6',
    switch: 'M4 8h16l-4-4 M20 16H4l4 4',
    next: 'M9 5l7 7-7 7',
    more: 'M5 12h.1 M12 12h.1 M19 12h.1',
    drag: 'M9 5h.1 M15 5h.1 M9 12h.1 M15 12h.1 M9 19h.1 M15 19h.1',
};

export default function Icon({ name, size = 18 }: { name: keyof typeof paths; size?: number }) {
    return (
        <svg width={size} height={size} aria-hidden="true" viewBox="0 0 24 24" fill="none"
            stroke="currentColor" strokeWidth={name === 'more' || name === 'drag' ? 3.6 : 1.8}
            strokeLinecap="round" strokeLinejoin="round" className="shrink-0">
            <path d={paths[name]} />
        </svg>
    );
}
