import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { directory, locations } from './widgetCatalogue';
import AustralianCompanyNumberGenerator from '../../components/widgets/AustralianCompanyNumberGenerator';
import AustralianCompanyNumberValidator from '../../components/widgets/AustralianCompanyNumberValidator';
import AustralianTaxFileNumberGenerator from '../../components/widgets/AustralianTaxFileNumberGenerator';
import AustralianTaxFileNumberValidator from '../../components/widgets/AustralianTaxFileNumberValidator';
import NewZealandIRDGenerator from '../../components/widgets/NewZealandIRDGenerator';
import NewZealandIRDValidator from '../../components/widgets/NewZealandIRDValidator';
import NewZealandIRDV2Generator from '../../components/widgets/NewZealandIRDV2Generator';
import NewZealandIRDV2Validator from '../../components/widgets/NewZealandIRDV2Validator';
import LayoutDefault from '../../layouts/LayoutDefault';
import { useDocTitle } from '../../routes/Hooks';
import { GetAbnGeneratorLink, GetAbnValidatorLink, GetAcnGeneratorLink, GetAcnValidatorLink, GetIrdGeneratorLink, GetIrdValidatorLink, GetIrdV2GeneratorLink, GetIrdV2ValidatorLink, GetMedicareGeneratorLink, GetMedicareValidatorLink, GetTfnGeneratorLink, GetTfnValidatorLink, GetNzBankAccountValidatorLink, GetNzbnGeneratorLink, GetNzbnValidatorLink, GetAuBsbValidatorLink, GetIbanValidatorLink } from '../../routes/RouteLinkHelpers';
import AustralianMedicareNumberValidator from '../../components/widgets/AustralianMedicareNumberValidator';
import AustralianMedicareNumberGenerator from '../../components/widgets/AustralianMedicareNumberGenerator';
import AustralianBusinessNumberGenerator from '../../components/widgets/AustralianBusinessNumberGenerator';
import AustralianBusinessNumberValidator from '../../components/widgets/AustralianBusinessNumberValidator';
import NewZealandBankAccountValidator from '../../components/widgets/NewZealandBankAccountValidator';
import NewZealandBusinessNumberGenerator from '../../components/widgets/NewZealandBusinessNumberGenerator';
import NewZealandBusinessNumberValidator from '../../components/widgets/NewZealandBusinessNumberValidator';
import AustralianBsbValidator from '../../components/widgets/AustralianBsbValidator';
import IbanValidator from '../../components/widgets/IbanValidator';

export default function ViewWidgetsList() {
    useDocTitle("Generators and Validators");
    const [location, setLocation] = useState('');
    const [action, setAction] = useState('');
    const filtered = !!(location || action);
    const groups = Object.entries(directory).map(([region, entries]) => ({
        region,
        entries: entries.filter(entry =>
            (!location || location === region || location === entry.country) &&
            (action !== 'generate' || entry.generate) && (action !== 'validate' || entry.validate)
        ),
    })).filter(group => group.entries.length);
    const count = groups.flatMap(group => group.entries).reduce((total, entry) =>
        total + Number(!!entry.generate && action !== 'validate') + Number(!!entry.validate && action !== 'generate'), 0);

    return (
        <LayoutDefault
            loading={false}
        >
            <div className="min-h-screen bg-gray-50 text-gray-800 px-4 md:px-6">
                <div className="mx-auto max-w-6xl pt-6 sm:pt-9 pb-12">
                    <div className="mb-6 font-normal">
                        <p className="text-sm font-medium uppercase tracking-wide text-sky-700">Widgets</p>
                        <h1 className="mt-1 text-2xl sm:text-3xl font-semibold tracking-tight text-gray-900">
                            Generators and Validators
                        </h1>
                        <p className="mt-2 leading-relaxed text-gray-600">
                            Create valid test samples and validate your input. Let us know if there's another tool that you'd like us to build!{' '}
                            <Link to="/contact" className="text-link hover:underline">Contact</Link>
                        </p>
                    </div>
                    <div className="flex flex-wrap gap-3 items-center font-normal mb-6">
                        <span className="w-full sm:w-auto mr-auto text-sm text-gray-600" aria-live="polite">
                            {count} {count === 1 ? 'widget' : 'widgets'}
                        </span>
                        <select className="grow sm:grow-0 min-w-0 max-w-full h-10 rounded-lg border border-gray-300 bg-white px-2 text-sm"
                            aria-label="Country or region" value={location} onChange={e => setLocation(e.target.value)}>
                            <option value="">All countries and regions</option>
                            {locations.map(name => <option key={name}>{name}</option>)}
                        </select>
                        <select className="grow sm:grow-0 min-w-0 h-10 rounded-lg border border-gray-300 bg-white px-2 text-sm"
                            aria-label="Widget type" value={action} onChange={e => setAction(e.target.value)}>
                            <option value="">All widgets</option>
                            <option value="generate">Generators</option>
                            <option value="validate">Validators</option>
                        </select>
                        {filtered && <button type="button" className="text-sky-700 hover:underline"
                            onClick={() => { setLocation(''); setAction(''); }}>Clear filters</button>}
                    </div>
                    {!groups.length && <p role="status">No matching widgets</p>}
                    <div className={`grid gap-6 items-start font-normal ${groups.length > 1 ? 'lg:grid-cols-2' : 'max-w-2xl'}`}>
                        {groups.map(({ region, entries }) => (
                            <section key={region} className={`min-w-0 ${region === 'Pacific Islands' && !filtered ? 'lg:row-span-2' : ''}`}>
                                <h2 className="text-lg font-semibold mb-3">{region}</h2>
                                <ul className="rounded-xl border border-gray-200 bg-white divide-y divide-gray-100 shadow-sm overflow-hidden">
                                    {entries.map(({ name, generate, validate }) => (
                                        <li key={name} className="flex items-center justify-between gap-3 px-3 sm:px-4 py-2 text-sm hover:bg-sky-50">
                                            <span className="font-medium">{name}</span>
                                            <span className={`shrink-0 gap-3 sm:gap-4 ${action ? 'flex' : 'grid grid-cols-2'}`}>
                                                {generate && action !== 'validate' && <Link className="py-1.5 font-medium text-sky-700 hover:underline" aria-label={`Generate ${region} ${name}`} to={generate.url}>Generate</Link>}
                                                {validate && action !== 'generate' && <Link className="col-start-2 py-1.5 font-medium text-sky-700 hover:underline" aria-label={`Validate ${region} ${name}`} to={validate.url}>Validate</Link>}
                                            </span>
                                        </li>
                                    ))}
                                </ul>
                            </section>
                        ))}
                    </div>
                    <div className={filtered ? 'hidden' : 'mt-12 grid gap-y-10 md:gap-y-16 md:gap-x-8 lg:gap-x-12 grid-cols-12 border-t border-gray-200 pt-10'}>
                        <div className="col-span-12 md:col-span-6">
                            <h2 className="text-3xl pb-4">IBAN Validator</h2>
                            Validate International Bank Account Numbers (IBANs) using the ISO 13616 MOD 97 algorithm. Supports 89+ countries
                            including all of Europe, the Middle East, and beyond.&nbsp;
                            <Link to={GetIbanValidatorLink()} className="text-link">Click here to validate an IBAN.</Link>
                        </div>
                        <div className="col-span-12 md:col-span-6">
                            <IbanValidator />
                        </div>

                        <div className="col-span-12 md:col-span-6">
                            <AustralianBsbValidator />
                        </div>
                        <div className="col-span-12 md:col-span-6">
                            <h2 className="text-3xl pb-4">Australian BSB Validator + Lookup</h2>
                            Validate and look up Australian BSB numbers using the AusPayNet directory. Returns institution name, branch
                            address, and payment flags.&nbsp;
                            <Link to={GetAuBsbValidatorLink()} className="text-link">Click here to validate a BSB.</Link>
                        </div>

                        <div className="col-span-12 md:col-span-6">
                            <h2 className="text-3xl pb-4">New Zealand Bank Account Validator</h2>
                            Validate New Zealand bank account numbers using the official IRD check digit algorithms. Supports all NZ banks
                            and their specific validation algorithms.&nbsp;
                            <Link to={GetNzBankAccountValidatorLink()} className="text-link">Click here to validate a NZ account number.</Link>
                        </div>
                        <div className="col-span-12 md:col-span-6">
                            <NewZealandBankAccountValidator />
                        </div>

                        <div className="col-span-12 md:col-span-6">
                            <NewZealandBusinessNumberValidator />
                        </div>
                        <div className="col-span-12 md:col-span-6">
                            <h2 className="text-3xl pb-4">New Zealand Business Number Validator</h2>
                            Validate NZBNs using the GS1 Mod 10 check digit algorithm. Checks format, check digit, and NZ prefix.&nbsp;
                            <Link to={GetNzbnValidatorLink()} className="text-link">Click here to validate an NZBN.</Link>
                        </div>

                        <div className="col-span-12 md:col-span-6">
                            <h2 className="text-3xl pb-4">New Zealand Business Number Generator</h2>
                            Generate mathematically valid NZBNs for testing. Uses the "9429" NZ GS1 prefix with a valid Mod 10 check digit.&nbsp;
                            <Link to={GetNzbnGeneratorLink()} className="text-link">Click here to generate an NZBN.</Link>
                        </div>
                        <div className="col-span-12 md:col-span-6">
                            <NewZealandBusinessNumberGenerator />
                        </div>

                        <div className="col-span-12 md:col-span-6">
                            <h2 className="text-3xl pb-4">Australian Company Number Generator</h2>
                            The Australian Company Number (ACN) is a unique nine digit identifier issued to each company. They
                            often appear on letterheads and emails and other formal documents sent from the company. This tool
                            can be used to create sample ACNs for testing.
                            &nbsp;<Link to={GetAcnGeneratorLink()} className="text-link">Click here to learn more.</Link>
                        </div>
                        <div className="col-span-12 md:col-span-6">
                            <AustralianCompanyNumberGenerator />
                        </div>

                        <div className="col-span-12 md:col-span-6">
                            <AustralianCompanyNumberValidator />
                        </div>
                        <div className="col-span-12 md:col-span-6">
                            <h2 className="text-3xl pb-4">Australian Company Number Validator</h2>
                            Use this tool to test whether a provided Australian Company Number (ACN) is valid. This tool
                            will ensure the number is the correct length and that the checksum is correct.
                            &nbsp;<Link to={GetAcnValidatorLink()} className="text-link">Click here to learn more.</Link>
                        </div>

                        <div className="col-span-12 md:col-span-6">
                            <h2 className="text-3xl pb-4">Australian Medicare Number Generator</h2>
                            This tool was released on the 18th May 2024. It can be used to generate valid Australian Medicare Numbers.&nbsp;
                            <Link to={GetMedicareGeneratorLink()} className="text-link">Click here to generate a Medicare Number.</Link>
                        </div>

                        <div className="col-span-12 md:col-span-6">
                            <AustralianMedicareNumberGenerator />
                        </div>

                        <div className="col-span-12 md:col-span-6">
                            <AustralianBusinessNumberValidator />
                        </div>
                        <div className="col-span-12 md:col-span-6">
                            <h2 className="text-3xl pb-4">Australian Business Number Validator</h2>
                            This is another tool released in May 2024. It can be used to validate Australian Business Numbers (ABNs).&nbsp;
                            <Link to={GetAbnValidatorLink()} className="text-link">Click here to validate an ABN.</Link>
                        </div>

                        <div className="col-span-12 md:col-span-6">
                            <h2 className="text-3xl pb-4">Australian Business Number Generator</h2>
                            An Australian Business Number (ABN) generator that can be used or creating test or sample ABNs.&nbsp;
                            <Link to={GetAbnGeneratorLink()} className="text-link">Click here to generate an ABN.</Link>
                        </div>

                        <div className="col-span-12 md:col-span-6">
                            <AustralianBusinessNumberGenerator />
                        </div>

                        <div className="col-span-12 md:col-span-6">
                            <AustralianTaxFileNumberValidator />
                        </div>
                        <div className="col-span-12 md:col-span-6">
                            <h2 className="text-3xl pb-4">Australian Tax File Number Validator</h2>
                            The Australian Tax File Number (TFN) validator is now available. <Link to={GetTfnValidatorLink()} className="text-link">Click here to validate your TFN.</Link>
                        </div>

                        <div className="col-span-12 md:col-span-6">
                            <h2 className="text-3xl pb-4">Australian Tax File Number Generator</h2>
                            The Australian Tax File Number generator we built on <a className="text-link" href="https://whatibroke.com/2013/07/24/tfn-generator" target="_blank" rel="noreferrer">whatibroke</a>
                            &nbsp;was ported over at the same time as the TFN validator. <Link to={GetTfnGeneratorLink()} className="text-link">Click here to generate a TFN.</Link>
                        </div>

                        <div className="col-span-12 md:col-span-6">
                            <AustralianTaxFileNumberGenerator />
                        </div>

                        <div className="col-span-12 md:col-span-6">
                            <NewZealandIRDValidator />
                        </div>
                        <div className="col-span-12 md:col-span-6">
                            <h2 className="text-3xl pb-4">New Zealand IRD Validator</h2>
                            The New Zealand Internal Revenue Department (IRD) number validator is now available. <Link to={GetIrdValidatorLink()} className="text-link">Click
                            here to validate your IRD number.</Link>
                        </div>

                        <div className="col-span-12 md:col-span-6">
                            <h2 className="text-3xl pb-4">New Zealand IRD Generator</h2>
                            The New Zealand Internal Revenue Department (IRD) number generator is now available. <Link to={GetIrdGeneratorLink()} className="text-link">Click
                            here to generate a test IRD number.</Link>
                        </div>
                        <div className="col-span-12 md:col-span-6">
                            <NewZealandIRDGenerator />
                        </div>

                        <div className="col-span-12 md:col-span-6">
                            <NewZealandIRDV2Validator />
                        </div>
                        <div className="col-span-12 md:col-span-6">
                            <h2 className="text-3xl pb-4">New Zealand IRD Validator (Post April 2026)</h2>
                            Updated to support the increased upper limit of 200,000,000 effective 1 April 2026. <Link to={GetIrdV2ValidatorLink()} className="text-link">Click
                            here to validate your IRD number.</Link>
                        </div>

                        <div className="col-span-12 md:col-span-6">
                            <h2 className="text-3xl pb-4">New Zealand IRD Generator (Post April 2026)</h2>
                            Updated to generate IRD numbers in the expanded range up to 200,000,000 effective 1 April 2026. <Link to={GetIrdV2GeneratorLink()} className="text-link">Click
                            here to generate a test IRD number.</Link>
                        </div>
                        <div className="col-span-12 md:col-span-6">
                            <NewZealandIRDV2Generator />
                        </div>

                        <div className="col-span-12 md:col-span-6">
                            <AustralianMedicareNumberValidator />
                        </div>
                        <div className="col-span-12 md:col-span-6">
                            <h2 className="text-3xl pb-4">Australian Medicare Number Validator</h2>
                            The Australian Medicare Number validator can be used to check if an Australian Medicare Number is valid.&nbsp;
                            <Link to={GetMedicareValidatorLink()} className="text-link">Click here to validate a Medicare Number.</Link>
                        </div>
                    </div>
                </div>
            </div>
        </LayoutDefault>
    )
}
