import React from 'react';
import { Link } from 'react-router-dom';
import { EnumWidgetId } from '../../@types/Widget';
import AustralianCompanyNumberGenerator from '../../components/widgets/AustralianCompanyNumberGenerator';
import LayoutWidget from '../../layouts/layoutWidget/LayoutWidget';
import { useDocTitle } from '../../routes/Hooks';
import { GetAcnValidatorLink } from '../../routes/RouteLinkHelpers';
import WidgetSamples from './WidgetSamples';


export default function ViewAustralianCompanyNumberGenerator() {
    useDocTitle("Australian Company Number (ACN) Generator");

    return (
        <LayoutWidget
            loading={false}
            headerSlug="widgets"
            headerTitle="ACN Generator"
            headerDescription="The ACN generator can be used to create valid Australian Company Numbers."
            buttonText="More Widgets"
            buttonLink="/widgets"
        >
            <div className="grid grid-cols-12 gap-y-10 md:gap-y-40 md:gap-x-10 lg:gap-x-20 px-5 xl:px-0">
                <div className="col-span-12 md:col-span-7">
                    <h2 className="text-3xl pb-4">Australian Company Number Generator</h2>
                    The Australian Company Number (ACN) is a unique nine digit identifier issued to each company. They
                    often appear on letterheads and emails and other formal documents sent from the company.
                </div>

                <div className="col-span-12 md:col-span-6">
                    <h2 className="text-2xl pb-4">Using the generator</h2>
                    To generate a new ACN simply click the generate button. We'll create a random, valid Australian Company Number
                    and display it on the page for you. These ACNs are free to use to validation and testing purposes.
                </div>

                <div className="col-span-12 md:col-span-6 md:text-right">
                    <AustralianCompanyNumberGenerator />
                </div>

                <WidgetSamples widgetId={EnumWidgetId.AUSTRALIAN_COMPANY_NUMBER_GENERATOR} />

                <div className="col-span-12 md:col-span-6">
                    <h3 className="text-2xl pb-4">Useful Links</h3>
                    There are a number of additional resources that may be helpful when using this tool:
                    <ul className="pl-8 pt-4 list-disc">
                        <li><Link to={GetAcnValidatorLink()} className="text-link">Australian Company Number Validator</Link></li>
                        <li>
                            <a
                                href="https://asic.gov.au/for-business/registering-a-company/steps-to-register-a-company/australian-company-numbers/"
                                className="text-link"
                                target="_blank"
                                rel="noopener noreferrer"
                            >
                                ASIC overview of ACNs
                            </a>
                        </li>
                    </ul>
                </div>
            </div>
        </LayoutWidget>
    )
}