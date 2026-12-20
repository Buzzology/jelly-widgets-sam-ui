import React from 'react';
import Icon from '../../components/Icon';
import { Widget } from '../widgets/widgetCatalogue';

// Local 4:3 SVGs from flag-icons 7.3.2. See public/img/flags/LICENSE.
const flags: Record<string, string> = {
    Australia: 'au', 'New Zealand': 'nz', 'United Kingdom': 'gb', Singapore: 'sg',
    Fiji: 'fj', Tonga: 'to', Vanuatu: 'vu', Samoa: 'ws', 'Papua New Guinea': 'pg',
    'Solomon Islands': 'sb', 'Cook Islands': 'ck',
};

export default function WidgetMeta({ item }: { item: Widget }) {
    const region = item.country || item.region;
    const code = flags[region];
    return (
        <span className="widget-meta">
            <span className="inline-flex items-center gap-1.5">
                {code ? <img alt="" width="16" height="12" src={`/img/flags/${code}.svg`} /> : <Icon name="globe" size={15} />}
                {region}
            </span>
            <span>{item.topics[0]}</span>
        </span>
    );
}
