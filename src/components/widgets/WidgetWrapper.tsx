import React from 'react';

export default function WidgetWrapper({ children }: { children: React.ReactNode }) {
    return (
        <div className="widget-wrapper bg-white rounded-xl p-5 sm:p-6 border border-gray-200 shadow-sm text-left font-normal">
            {children}
        </div>
    );
}
