import React, { ComponentProps, ReactNode } from 'react';
import { GeneratedDetail } from '../../components/form/CopyButton';
import { WidgetSwitch } from '../../components/widgets/WidgetTransfer';
import { Link } from 'react-router-dom';
import { EnumWidgetId as Id } from '../../@types/Widget';
import TestNumberGenerator from '../../components/widgets/TestNumberGenerator';
import TestNumberValidator from '../../components/widgets/TestNumberValidator';
import { GetAbnValidatorLink, GetAcnValidatorLink, GetNzBankAccountValidatorLink } from '../../routes/RouteLinkHelpers';
import { regionalGroups } from './RegionalNumberPages';
import { pacificGroups } from './PacificNumberPages';
import { businessGroups } from './BusinessNumberPages';

export type TestNumberPage = {
    title: string;
    slug: string;
    description: string;
    help: ReactNode;
} & (
    | ({ action: 'Generate' } & ComponentProps<typeof TestNumberGenerator>)
    | ({ action: 'Validate' } & ComponentProps<typeof TestNumberValidator>)
);

export type TestNumberGroup = {
    region: 'Australia' | 'New Zealand' | 'Pacific Islands' | 'United Kingdom' | 'International';
    country?: string;
    name: string;
    pages: TestNumberPage[];
};

export function testNumberLink(page: TestNumberPage) {
    return `/widgets/${page.widgetId}/${page.slug}`;
}

export function testNumberForm(page: TestNumberPage) {
    return page.action === 'Generate' ? <TestNumberGenerator {...page} /> : <TestNumberValidator {...page} />;
}

export const testNumberGroups: TestNumberGroup[] = [
    {
        region: 'Australia',
        name: 'Matching ABN and ACN',
        pages: [{
            action: 'Generate',
            widgetId: Id.AUSTRALIAN_COMPANY_PAIR_GENERATOR,
            slug: 'australian-abn-acn-pair-generator',
            title: 'ABN and ACN generator',
            description: 'Create a matching pair of Australian company identifiers for testing.',
            help: <>
                The ACN forms the last nine digits of this ABN. Use the pair to test a company form that compares both fields.
                Other types of businesses can have an ABN without an ACN.
                <p className="mt-4">Check each number with the <Link className="text-link" to={GetAbnValidatorLink()}>ABN validator</Link> or <Link className="text-link" to={GetAcnValidatorLink()}>ACN validator</Link>.</p>
            </>,
            label: 'Australian Business Number (ABN)',
            field: 'abn',
            details: data => <>
                Matching ACN <GeneratedDetail value={data.acn} label="Copy ACN" />
                <div>
                    <WidgetSwitch id={Id.AUSTRALIAN_BUSINESS_NUMBER_GENERATOR} value={data.abn} label="Open ABN validator" />{' '}
                    <WidgetSwitch id={Id.AUSTRALIAN_COMPANY_NUMBER_GENERATOR} value={data.acn} label="Open ACN validator" />
                </div>
            </>,
        }],
    },
    {
        region: 'Australia',
        name: 'Healthcare identifier',
        pages: [{
            action: 'Generate',
            widgetId: Id.AUSTRALIAN_HEALTHCARE_IDENTIFIER_GENERATOR,
            slug: 'australian-healthcare-identifier-generator',
            title: 'Australian healthcare ID generator',
            description: 'Generate a 16-digit IHI, HPI-I or HPI-O.',
            help: 'Choose the identifier type to set the six-digit prefix. The final digit completes the Luhn checksum.',
            label: 'Healthcare identifier',
            field: 'identifier',
            choice: { name: 'type', label: 'Identifier type', options: [
                ['IHI', 'IHI · Individual'], ['HPI-I', 'HPI-I · Practitioner'], ['HPI-O', 'HPI-O · Organisation'],
            ] },
            details: data => <>{data.type} with a valid Luhn checksum.</>,
        }, {
            action: 'Validate',
            widgetId: Id.AUSTRALIAN_HEALTHCARE_IDENTIFIER_VALIDATOR,
            slug: 'australian-healthcare-identifier-validator',
            title: 'Healthcare identifier validator',
            description: 'Check an Australian IHI, HPI-I or HPI-O.',
            help: 'Enter 16 digits, with or without spaces. The prefix identifies the person, practitioner or organisation type. The final digit is a Luhn check digit.',
            label: 'IHI, HPI-I or HPI-O',
            field: 'identifier',
            details: data => <>The {data.type} format and check digit are valid.</>,
        }],
    },
    {
        region: 'Australia',
        name: 'Electricity NMI',
        pages: [{
            action: 'Generate',
            widgetId: Id.AUSTRALIAN_NMI_GENERATOR,
            slug: 'australian-nmi-generator',
            title: 'NMI generator',
            description: 'Generate an Australian National Metering Identifier with its check digit.',
            help: 'Enter a ten-character base to calculate its final digit, or leave it blank to generate a complete NMI.',
            label: 'NMI with check digit',
            field: 'nmi',
            input: { name: 'base', label: 'Ten-character base (optional)' },
            details: data => <>The final check digit is {data.checkDigit}.</>,
        }, {
            action: 'Validate',
            widgetId: Id.AUSTRALIAN_NMI_VALIDATOR,
            slug: 'australian-nmi-validator',
            title: 'NMI validator',
            description: 'Check the 11-character NMI shown on an Australian electricity bill.',
            help: 'Enter the ten-character base followed by its numeric check digit. Older NMIs can include letters. Leave out any datastream suffix.',
            label: 'NMI with check digit',
            field: 'nmi',
            details: data => <>The NMI passes the checksum with final digit {data.checkDigit}.</>,
        }],
    },
    {
        region: 'Australia',
        name: 'Fictional phone number',
        pages: [{
            action: 'Generate',
            widgetId: Id.AUSTRALIAN_PHONE_NUMBER_GENERATOR,
            slug: 'australian-fictional-phone-number-generator',
            title: 'Australian phone number generator',
            description: 'Generate a mobile or landline number in Australian and international formats.',
            help: <>Choose mobile or an area code. Numbers come from <a href="https://www.acma.gov.au/phone-numbers-use-tv-shows-films-and-creative-works" className="text-link">ACMA’s reserved ranges</a>.</>,
            label: 'Phone number',
            field: 'number',
            choice: { name: 'area', label: 'Number type', options: [
                ['mobile', 'Mobile'], ['02', '02 · NSW and ACT'], ['03', '03 · Victoria and Tasmania'],
                ['07', '07 · Queensland'], ['08', '08 · SA, WA and NT'],
            ] },
            details: data => <>International format <GeneratedDetail value={data.international} label="Copy international" /></>,
        }],
    },
    {
        region: 'New Zealand',
        name: 'National Health Index (NHI)',
        pages: [{
            action: 'Generate',
            widgetId: Id.NEW_ZEALAND_NHI_GENERATOR,
            slug: 'new-zealand-nhi-generator',
            title: 'NZ NHI generator',
            description: 'Create a test National Health Index number in either New Zealand format.',
            help: 'Both formats use the Z test prefix. The original format ends in a digit and the expanded format ends in a letter.',
            label: 'Test NHI number',
            field: 'nhi',
            choice: { name: 'format', label: 'NHI format', options: [
                ['original', 'Original · numeric check digit'], ['expanded', 'Expanded · alphabetic check character'],
            ] },
            details: data => <>This is a test number in the {data.format} format.</>,
        }, {
            action: 'Validate',
            widgetId: Id.NEW_ZEALAND_NHI_VALIDATOR,
            slug: 'new-zealand-nhi-validator',
            title: 'NZ NHI validator',
            description: 'Check the format and final character of a New Zealand NHI number.',
            help: 'The validator detects both formats. Try ZAC5361 for the original format or ZBN77VL for the expanded format.',
            label: 'NHI number',
            field: 'nhi',
            details: data => <>The {data.format} format and check character are valid. {data.testNumber && 'This is a test number.'}</>,
        }],
    },
    {
        region: 'New Zealand',
        name: 'Bank account',
        pages: [{
            action: 'Generate',
            widgetId: Id.NEW_ZEALAND_BANK_ACCOUNT_GENERATOR,
            slug: 'new-zealand-bank-account-generator',
            title: 'NZ bank account generator',
            description: 'Generate one sample account number for a New Zealand bank.',
            help: <>
                Choose a bank to get the hyphenated account number and its zero-padded 18-digit equivalent.
                <p className="mt-4"><Link className="text-link" to={GetNzBankAccountValidatorLink()}>Validate an NZ bank account</Link></p>
            </>,
            label: 'NZ bank account number',
            field: 'accountNumber',
            choice: { name: 'bankId', label: 'Bank', options: [
                ['01', 'ANZ'], ['02', 'BNZ'], ['03', 'Westpac'], ['12', 'ASB'], ['38', 'Kiwibank'],
            ] },
            details: data => <>{data.bankName} test account. Padded format <GeneratedDetail value={data.paddedAccount} label="Copy padded" /></>,
        }],
    },
    {
        region: 'New Zealand',
        name: 'Bank and branch code',
        pages: [{
            action: 'Validate',
            widgetId: Id.NEW_ZEALAND_BANK_BRANCH_VALIDATOR,
            slug: 'new-zealand-bank-branch-validator',
            title: 'NZ bank branch checker',
            description: 'Check a six-digit clearing code against the built-in bank and branch ranges.',
            help: <>Enter the first two parts of an NZ account number, such as 01-0902. For current branch listings see the <a className="text-link" href="https://www.paymentsnz.co.nz/resources/industry-registers/bank-branch-register/">Payments NZ register</a>.</>,
            label: 'Bank and branch code',
            field: 'code',
            details: data => <>{data.code} falls within the built-in range for {data.bankName}.</>,
        }],
    },
    {
        region: 'International',
        name: 'AU and NZ Peppol ID',
        pages: [{
            action: 'Generate',
            widgetId: Id.PEPPOL_ID_GENERATOR,
            slug: 'peppol-id-generator',
            title: 'Peppol ID generator',
            description: 'Build an eInvoicing participant ID from an Australian ABN or New Zealand NZBN.',
            help: 'Choose the business number type. Enter a number or leave it blank to generate one. The result includes the short and full participant IDs.',
            label: 'Peppol ID',
            field: 'participantId',
            choice: { name: 'scheme', label: 'Business number type', options: [
                ['0151', 'Australia · ABN'], ['0088', 'New Zealand · NZBN'],
            ] },
            input: { name: 'number', label: 'Business number (optional)' },
            details: data => <>Full participant ID <GeneratedDetail value={data.fullId} label="Copy full ID" /></>,
        }, {
            action: 'Validate',
            widgetId: Id.PEPPOL_ID_VALIDATOR,
            slug: 'peppol-id-validator',
            title: 'Peppol ID validator',
            description: 'Check an eInvoicing ID that uses an Australian ABN or New Zealand NZBN.',
            help: 'Paste the short or full ID to check the scheme and business number checksum. Supported combinations are 0151 with an ABN and 0088 with an NZBN.',
            label: 'Peppol participant ID',
            field: 'participantId',
            details: data => <>The ID passes the format and checksum checks. Business number <strong>{data.number}</strong></>,
        }],
    },
    {
        region: 'International',
        name: 'GTIN-13 barcode number',
        pages: [{
            action: 'Generate',
            widgetId: Id.GTIN_13_GENERATOR,
            slug: 'gtin-13-generator',
            title: 'GTIN-13 generator',
            description: 'Generate a sample barcode number or calculate its final digit.',
            help: 'Enter the first 12 digits, including any leading zeroes, or leave the field empty to generate a complete GTIN-13.',
            label: 'GTIN-13',
            field: 'gtin',
            input: { name: 'base', label: 'First 12 digits (optional)' },
            details: data => <>The GS1 check digit is {data.checkDigit}.</>,
        }, {
            action: 'Validate',
            widgetId: Id.GTIN_13_VALIDATOR,
            slug: 'gtin-13-validator',
            title: 'GTIN-13 validator',
            description: 'Check a 13-digit Global Trade Item Number.',
            help: 'Enter all 13 digits from the barcode, including any leading zeroes.',
            label: 'GTIN-13',
            field: 'gtin',
            details: data => <>The GTIN-13 passes the checksum with final digit {data.checkDigit}.</>,
        }],
    },
    ...regionalGroups,
    ...pacificGroups,
];

// Add the missing action to an existing group without changing its original URL.
for (const group of businessGroups) {
    const other = testNumberGroups.find(existing => existing.region === group.region &&
        (existing.name === group.name ||
            (existing.name === 'Fictional phone number' && group.name.endsWith('phone number'))));
    if (other) other.pages.push(...group.pages);
    else testNumberGroups.push(group);
}
