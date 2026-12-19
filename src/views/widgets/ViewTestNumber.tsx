import React from 'react';
import { Link } from 'react-router-dom';
import LayoutWidget from '../../layouts/layoutWidget/LayoutWidget';
import { useDocTitle } from '../../routes/Hooks';
import { TestNumberGroup, TestNumberPage, testNumberForm, testNumberLink } from './TestNumberPages';
import WidgetSamples from './WidgetSamples';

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
            <div className="grid grid-cols-12 gap-y-8 md:gap-x-12 md:gap-y-10 px-4 md:px-6 xl:px-0">
                <div className="col-span-12 md:col-span-6 min-w-0 md:order-none order-1">
                    <h2 className="text-xl font-semibold mb-3">{group.name}</h2>
                    <div className="leading-relaxed">{page.help}</div>
                    {group.pages.filter(other => other !== page).map(other => (
                        <Link className="text-link inline-block mt-4" key={other.widgetId} to={testNumberLink(other)}>
                            {other.title}
                        </Link>
                    ))}
                </div>
                <div className="col-span-12 md:col-span-6 min-w-0">
                    {testNumberForm(page)}
                </div>
                <WidgetSamples widgetId={page.widgetId} />
            </div>
        </LayoutWidget>
    );
}
