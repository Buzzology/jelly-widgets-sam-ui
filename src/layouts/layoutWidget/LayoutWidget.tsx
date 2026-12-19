import React from 'react';
import { useMatch } from 'react-router-dom';
import { DashboardToggle } from '../../views/dashboard/DashboardContext';
import LayoutDefault from '../LayoutDefault';
import LayoutHeadingBlock from './LayoutHeadingBlock';

type LayoutWigdetProps = {
    children: React.ReactNode,
    loading: boolean,
    headerSlug: string,
    headerTitle: string,
    headerDescription: string,
    buttonText: string,
    buttonLink: string,
}

const LayoutWidget = ({
    children,
    loading,
    headerSlug,
    headerTitle,
    headerDescription,
    buttonText,
    buttonLink,
}: LayoutWigdetProps) => {
    const id = useMatch('/widgets/:id/*')?.params.id;
    return (
        <LayoutDefault loading={loading}>
            <LayoutHeadingBlock
                headerSlug={headerSlug}
                headerTitle={headerTitle}
                headerDescription={headerDescription}
                buttonText={buttonText}
                buttonLink={buttonLink}
                additionalAction={id && <DashboardToggle id={id} />}
            />
            <div className="min-h-screen flex justify-center">
                <div className="max-w-md md:max-w-5xl min-w-0 flex-grow pt-8 md:pt-10 pb-12 text-gray-800 font-normal">
                    {children}
                </div>
            </div>
        </LayoutDefault>
    );
}

export default LayoutWidget;
