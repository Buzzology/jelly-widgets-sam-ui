import React from 'react';
import { GeneratedDetail } from '../../components/form/CopyButton';
import { EnumWidgetId as Id } from '../../@types/Widget';
import type { TestNumberGroup } from './TestNumberPages';

const phonePlans = [
    {
        name: 'Fiji', slug: 'fiji', dial: '+679', code: 'FJ',
        generate: Id.FIJI_PHONE_NUMBER_GENERATOR, validate: Id.FIJI_PHONE_NUMBER_VALIDATOR,
    },
    {
        name: 'Tonga', slug: 'tonga', dial: '+676', code: 'TO',
        generate: Id.TONGA_PHONE_NUMBER_GENERATOR, validate: Id.TONGA_PHONE_NUMBER_VALIDATOR,
    },
    {
        name: 'Vanuatu', slug: 'vanuatu', dial: '+678', code: 'VU',
        generate: Id.VANUATU_PHONE_NUMBER_GENERATOR, validate: Id.VANUATU_PHONE_NUMBER_VALIDATOR,
    },
    {
        name: 'Samoa', slug: 'samoa', dial: '+685', code: 'WS',
        generate: Id.SAMOA_PHONE_NUMBER_GENERATOR, validate: Id.SAMOA_PHONE_NUMBER_VALIDATOR,
    },
    {
        name: 'Papua New Guinea', slug: 'papua-new-guinea', dial: '+675', code: 'PG',
        generate: Id.PAPUA_NEW_GUINEA_PHONE_NUMBER_GENERATOR, validate: Id.PAPUA_NEW_GUINEA_PHONE_NUMBER_VALIDATOR,
    },
    {
        name: 'Solomon Islands', slug: 'solomon-islands', dial: '+677', code: 'SB',
        generate: Id.SOLOMON_ISLANDS_PHONE_NUMBER_GENERATOR, validate: Id.SOLOMON_ISLANDS_PHONE_NUMBER_VALIDATOR,
    },
    {
        name: 'Cook Islands', slug: 'cook-islands', dial: '+682', code: 'CK',
        generate: Id.COOK_ISLANDS_PHONE_NUMBER_GENERATOR, validate: Id.COOK_ISLANDS_PHONE_NUMBER_VALIDATOR,
    },
];

export const issuerOptions: [string, string][] = [
    ['AU', 'Australia'], ['NZ', 'New Zealand'],
    ...phonePlans.map(({ code, name }): [string, string] => [code, name]),
    ['ID', 'Indonesia'], ['JP', 'Japan'], ['MY', 'Malaysia'], ['PH', 'Philippines'],
    ['SG', 'Singapore'], ['GB', 'United Kingdom'],
];

const phoneGroups = phonePlans.map(({ name, slug, dial, generate, validate }): TestNumberGroup => ({
    region: 'Pacific Islands',
    country: name,
    name: name + ' phone number',
    pages: [{
        action: 'Generate',
        widgetId: generate,
        slug: slug + '-phone-number-generator',
        title: name + ' phone number generator',
        description: 'Generate a mobile or landline number in national and international formats.',
        help: `Choose a line type to generate the local digits and the corresponding ${dial} number.`,
        label: 'National number',
        field: 'number',
        choice: { name: 'type', label: 'Line type', options: [['mobile', 'Mobile'], ['landline', 'Landline']] },
        details: data => <>International format <GeneratedDetail value={data.international} label="Copy international" /></>,
    }, {
        action: 'Validate',
        widgetId: validate,
        slug: slug + '-phone-number-validator',
        title: name + ' phone number validator',
        description: 'Check the length and prefix and identify the line type.',
        help: `Enter the national number or include ${dial}. Spaces and hyphens between digit groups are optional.`,
        label: 'Phone number',
        field: 'number',
        details: data => <>{data.type === 'mobile' ? 'Mobile' : 'Landline'} · <strong className="select-all">{data.international}</strong></>,
    }],
}));

export const pacificGroups: TestNumberGroup[] = [
    {
        region: 'Pacific Islands',
        country: 'Fiji',
        name: 'Fiji taxpayer ID (TIN)',
        pages: [{
            action: 'Generate',
            widgetId: Id.FIJI_TIN_GENERATOR,
            slug: 'fiji-tin-generator',
            title: 'Fiji TIN generator',
            description: 'Generate a taxpayer identification number in the current or legacy format.',
            help: 'The Taxpayer Online Service (TPOS) uses ten digits starting with 29. Older nine-digit numbers use the first two digits to identify the registration category.',
            label: 'Fiji TIN',
            field: 'tin',
            choice: { name: 'type', label: 'Registration format', options: [
                ['29', 'TPOS · 29'], ['individual', 'Individual · 01–26'], ['30', 'Partnership · 30'],
                ['40', 'Shipping and insurance · 40'], ['50', 'Company · 50'], ['60', 'Non-profit · 60'],
                ['70', 'Estate · 70'], ['75', 'Trust · 75'], ['80', 'Co-operative · 80'], ['90', 'Government · 90'],
            ] },
            details: data => <>{data.category} · Prefix {data.prefix}</>,
        }, {
            action: 'Validate',
            widgetId: Id.FIJI_TIN_VALIDATOR,
            slug: 'fiji-tin-validator',
            title: 'Fiji TIN format checker',
            description: 'Check the registration prefix and digit count.',
            help: <>Enter a nine or ten digit TIN. The result shows the <a href="https://frcs.org.fj/our-services/taxation-section/individuals/registrations/" className="text-link">FRCS registration category</a> for legacy numbers.</>,
            label: 'Fiji TIN',
            field: 'tin',
            details: data => <>{data.category} format · Prefix {data.prefix} and length match.</>,
        }],
    },
    ...phoneGroups,
    {
        region: 'International',
        name: 'SWIFT / BIC',
        pages: [{
            action: 'Generate',
            widgetId: Id.BIC_GENERATOR,
            slug: 'swift-bic-generator',
            title: 'SWIFT / BIC generator',
            description: 'Create an eight or eleven character Business Identifier Code.',
            help: 'Choose a country for the eight-character BIC. Add a three-character branch code to generate the longer form.',
            label: 'BIC',
            field: 'bic',
            choice: { name: 'country', label: 'Country', options: issuerOptions },
            input: { name: 'branch', label: 'Branch code (optional)' },
            details: data => <>Prefix {data.prefix} · Country {data.country}{data.branch && <> · Branch {data.branch}</>}</>,
        }, {
            action: 'Validate',
            widgetId: Id.BIC_VALIDATOR,
            slug: 'swift-bic-validator',
            title: 'SWIFT / BIC format checker',
            description: 'Check the BIC structure and country code.',
            help: 'Enter an eight-character BIC or include its three-character branch code to see a breakdown of the fields.',
            label: 'BIC',
            field: 'bic',
            details: data => <>Prefix {data.prefix} · Country {data.country} · Suffix {data.suffix}{data.branch && <> · Branch {data.branch}</>}</>,
        }],
    },
];
