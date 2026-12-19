import React from 'react';
import { Link } from 'react-router-dom';
import LayoutWidget from '../../layouts/layoutWidget/LayoutWidget';
import TestNumberGenerator from '../../components/widgets/TestNumberGenerator';
import TestNumberValidator from '../../components/widgets/TestNumberValidator';
import { useDocTitle } from '../../routes/Hooks';
import { TestNumberGroup, TestNumberPage } from './TestNumberPages';
import WidgetSamples from './WidgetSamples';

export function testNumberLink(page: TestNumberPage) {
    return `/widgets/${page.widgetId}/${page.slug}`;
}

export default function ViewTestNumber({ page, group }: { page: TestNumberPage; group: TestNumberGroup }) {
    useDocTitle(page.title);

    return (
        <LayoutWidget
            loading={false}
            headerSlug="Widgets"
            headerTitle={page.title}
            headerDescription={page.description}
            buttonText="More Widgets"
            buttonLink="/widgets"
        >
            <div className="grid grid-cols-12 gap-y-10 md:gap-x-12 md:gap-y-16 px-5 xl:px-0">
                <div className="col-span-12 md:col-span-6 min-w-0">
                    <h2 className="text-2xl mb-3">{group.name}</h2>
                    <div className="leading-relaxed">{page.help}</div>
                    {group.pages.filter(other => other !== page).map(other => (
                        <Link className="text-link inline-block mt-4" key={other.widgetId} to={testNumberLink(other)}>
                            {other.title}
                        </Link>
                    ))}
                </div>
                <div className="col-span-12 md:col-span-6 min-w-0">
                    {page.action === 'Generate' ? <TestNumberGenerator {...page} /> : <TestNumberValidator {...page} />}
                </div>
                <WidgetSamples widgetId={page.widgetId} />
            </div>
        </LayoutWidget>
    );
}
