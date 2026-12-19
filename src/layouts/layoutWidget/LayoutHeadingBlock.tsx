import React from 'react';
import { Link } from 'react-router-dom';
import Icon from '../../components/Icon';

interface ILayoutHeadingBlockProps {
    headerSlug: string;
    headerTitle: string;
    headerDescription: string;
    buttonText: string;
    buttonLink: string;
    additionalAction?: React.ReactNode;
}

export default function LayoutHeadingBlock({
    headerSlug, headerTitle, headerDescription, buttonLink, buttonText, additionalAction,
}: ILayoutHeadingBlockProps) {
    return (
        <div className="border-b border-gray-200 bg-gray-50 px-4 md:px-6 py-6 md:py-8">
            <div className="max-w-5xl mx-auto flex flex-wrap gap-5 justify-between items-center font-normal">
                <div className="max-w-2xl min-w-0">
                    <p className="text-sm font-medium uppercase tracking-wide text-sky-700">{headerSlug}</p>
                    <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight mt-2 text-gray-900">{headerTitle}</h1>
                    <p className="mt-2 leading-relaxed text-gray-600">{headerDescription}</p>
                </div>
                <div className="flex flex-wrap items-center gap-4">
                    <Link className="inline-flex items-center gap-1 font-medium text-sm text-sky-700 hover:underline" to={buttonLink}>
                        <span className="rotate-180"><Icon name="next" size={15} /></span>
                        {buttonText}
                    </Link>
                    {additionalAction}
                </div>
            </div>
        </div>
    );
}
