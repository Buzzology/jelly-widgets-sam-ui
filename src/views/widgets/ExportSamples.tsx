import React from 'react';
import { EnumWidgetId } from '../../@types/Widget';
import Icon from '../../components/Icon';
import { sampleWorkbook } from './sampleWorkbook';

export default function ExportSamples({ ids, name }: { ids: EnumWidgetId[]; name: string }) {
    function download() {
        const blob = new Blob([sampleWorkbook(ids)], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
        const url = URL.createObjectURL(blob);
        const anchor = document.createElement('a');
        anchor.href = url;
        anchor.download = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/-$/, '') + '-test-cases.xlsx';
        anchor.click();
        window.setTimeout(() => URL.revokeObjectURL(url), 30000);
    }

    return (
        <button type="button" className="inline-flex items-center gap-1.5 text-sm font-semibold text-sky-700 hover:underline py-2"
            onClick={download} aria-label="Export to Excel" title="Download all samples and expected results in this view">
            <Icon name="down" size={16} /> Export to Excel
        </button>
    );
}
