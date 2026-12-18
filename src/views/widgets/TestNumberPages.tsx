import React, { ComponentProps, ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { EnumWidgetId as Id } from '../../@types/Widget';
import TestNumberGenerator from '../../components/widgets/TestNumberGenerator';
import TestNumberValidator from '../../components/widgets/TestNumberValidator';
import { GetAbnValidatorLink, GetAcnValidatorLink, GetNzBankAccountValidatorLink } from '../../routes/RouteLinkHelpers';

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
    name: string;
    pages: TestNumberPage[];
};

export const testNumberGroups: TestNumberGroup[] = [
    {
        name: 'Australian ABN and ACN pair',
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
            details: data => <>Matching ACN <strong className="select-all">{data.acn}</strong></>,
        }],
    },
    {
        name: 'Australian healthcare identifier',
        pages: [{
            action: 'Validate',
            widgetId: Id.AUSTRALIAN_HEALTHCARE_IDENTIFIER_VALIDATOR,
            slug: 'australian-healthcare-identifier-validator',
            title: 'Healthcare identifier validator',
            description: 'Check an Australian IHI, HPI-I or HPI-O.',
            help: 'Enter a 16-digit test identifier for a person, practitioner or organisation. The check covers the identifier type and check digit. Use test data only. No patient or provider records are queried.',
            label: 'IHI, HPI-I or HPI-O',
            field: 'identifier',
            details: data => <>The {data.type} format and check digit are valid.</>,
        }],
    },
    {
        name: 'Australian electricity NMI',
        pages: [{
            action: 'Generate',
            widgetId: Id.AUSTRALIAN_NMI_GENERATOR,
            slug: 'australian-nmi-generator',
            title: 'NMI generator',
            description: 'Generate an Australian National Metering Identifier with its check digit.',
            help: 'Leave the field blank for a sample NMI or enter a ten-character base to calculate its final digit. This tool does not check meter allocations.',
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
        name: 'Australian fictional phone number',
        pages: [{
            action: 'Generate',
            widgetId: Id.AUSTRALIAN_PHONE_NUMBER_GENERATOR,
            slug: 'australian-fictional-phone-number-generator',
            title: 'Australian phone number generator',
            description: 'Choose a fictional number for a demo, mock-up or screenshot.',
            help: <>The generator uses <a href="https://www.acma.gov.au/phone-numbers-use-tv-shows-films-and-creative-works" className="text-link">ACMA’s reserved numbers</a>. Use these examples for display and formatting tests only.</>,
            label: 'Phone number',
            field: 'number',
            choice: { name: 'area', label: 'Number type', options: [
                ['mobile', 'Mobile'], ['02', '02 · NSW and ACT'], ['03', '03 · Victoria and Tasmania'],
                ['07', '07 · Queensland'], ['08', '08 · SA, WA and NT'],
            ] },
            details: data => <>International format <strong className="select-all">{data.international}</strong></>,
        }],
    },
    {
        name: 'NZ National Health Index (NHI)',
        pages: [{
            action: 'Generate',
            widgetId: Id.NEW_ZEALAND_NHI_GENERATOR,
            slug: 'new-zealand-nhi-generator',
            title: 'NZ NHI generator',
            description: 'Create a test National Health Index number in either New Zealand format.',
            help: 'Test numbers start with Z. The original format ends in a digit, while the expanded format ends in a letter. These samples are for testing your software and do not create patient records.',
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
            help: 'Use test data only. Try ZAC5361 for the original format or ZBN77VL for the expanded format. The validator does not look up patient records.',
            label: 'NHI number',
            field: 'nhi',
            details: data => <>The {data.format} format and check character are valid. {data.testNumber && 'This is a test number.'}</>,
        }],
    },
    {
        name: 'NZ bank account',
        pages: [{
            action: 'Generate',
            widgetId: Id.NEW_ZEALAND_BANK_ACCOUNT_GENERATOR,
            slug: 'new-zealand-bank-account-generator',
            title: 'NZ bank account generator',
            description: 'Generate one sample account number for a New Zealand bank.',
            help: <>
                Choose a bank to test your account fields and check digit handling. A sample could match an existing account. Never use it for a payment.
                <p className="mt-4"><Link className="text-link" to={GetNzBankAccountValidatorLink()}>Validate an NZ bank account</Link></p>
            </>,
            label: 'NZ bank account number',
            field: 'accountNumber',
            choice: { name: 'bankId', label: 'Bank', options: [
                ['01', 'ANZ'], ['02', 'BNZ'], ['03', 'Westpac'], ['12', 'ASB'], ['38', 'Kiwibank'],
            ] },
            details: data => <>{data.bankName} test account. Padded format <strong className="select-all">{data.paddedAccount}</strong></>,
        }],
    },
    {
        name: 'NZ bank and branch code',
        pages: [{
            action: 'Validate',
            widgetId: Id.NEW_ZEALAND_BANK_BRANCH_VALIDATOR,
            slug: 'new-zealand-bank-branch-validator',
            title: 'NZ bank branch checker',
            description: 'Check a six-digit clearing code against the built-in bank and branch ranges.',
            help: <>Enter the first two parts of an NZ account number, such as 01-0902. A range match cannot confirm a specific branch is open. For current listings see the <a className="text-link" href="https://www.paymentsnz.co.nz/resources/industry-registers/bank-branch-register/">Payments NZ register</a>.</>,
            label: 'Bank and branch code',
            field: 'code',
            details: data => <>{data.code} falls within the built-in range for {data.bankName}.</>,
        }],
    },
    {
        name: 'AU and NZ Peppol ID',
        pages: [{
            action: 'Generate',
            widgetId: Id.PEPPOL_ID_GENERATOR,
            slug: 'peppol-id-generator',
            title: 'Peppol ID generator',
            description: 'Build an eInvoicing participant ID from an Australian ABN or New Zealand NZBN.',
            help: 'Choose the business number type. Enter a number to format or leave it blank for a test example. The generator returns both short and full IDs without registering a participant.',
            label: 'Peppol ID',
            field: 'participantId',
            choice: { name: 'scheme', label: 'Business number type', options: [
                ['0151', 'Australia · ABN'], ['0088', 'New Zealand · NZBN'],
            ] },
            input: { name: 'number', label: 'Business number (optional)' },
            details: data => <>Full participant ID <span className="block font-mono select-all">{data.fullId}</span></>,
        }, {
            action: 'Validate',
            widgetId: Id.PEPPOL_ID_VALIDATOR,
            slug: 'peppol-id-validator',
            title: 'Peppol ID validator',
            description: 'Check an eInvoicing ID that uses an Australian ABN or New Zealand NZBN.',
            help: 'Paste the short or full ID. This checks the scheme and the business number checksum. For scheme 0088 only NZBNs are supported. The check does not confirm Peppol registration.',
            label: 'Peppol participant ID',
            field: 'participantId',
            details: data => <>The ID passes the format and checksum checks. Business number <strong>{data.number}</strong></>,
        }],
    },
    {
        name: 'GTIN-13 barcode number',
        pages: [{
            action: 'Generate',
            widgetId: Id.GTIN_13_GENERATOR,
            slug: 'gtin-13-generator',
            title: 'GTIN-13 generator',
            description: 'Generate a sample barcode number or calculate its final digit.',
            help: 'Enter 12 digits, including any leading zeroes, or leave the field empty for a test number. A generated value does not establish a GS1 product allocation.',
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
            help: 'Enter all 13 digits from the barcode, including any leading zeroes. The result confirms the checksum only.',
            label: 'GTIN-13',
            field: 'gtin',
            details: data => <>The GTIN-13 passes the checksum with final digit {data.checkDigit}.</>,
        }],
    },
];
