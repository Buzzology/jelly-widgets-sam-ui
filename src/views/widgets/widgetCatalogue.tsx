import React from 'react';
import { topicsFor } from './categories';
import { EnumWidgetId as Id } from '../../@types/Widget';
import AustralianCompanyNumberGenerator from '../../components/widgets/AustralianCompanyNumberGenerator';
import AustralianCompanyNumberValidator from '../../components/widgets/AustralianCompanyNumberValidator';
import AustralianTaxFileNumberGenerator from '../../components/widgets/AustralianTaxFileNumberGenerator';
import AustralianTaxFileNumberValidator from '../../components/widgets/AustralianTaxFileNumberValidator';
import NewZealandIRDGenerator from '../../components/widgets/NewZealandIRDGenerator';
import NewZealandIRDValidator from '../../components/widgets/NewZealandIRDValidator';
import NewZealandIRDV2Generator from '../../components/widgets/NewZealandIRDV2Generator';
import NewZealandIRDV2Validator from '../../components/widgets/NewZealandIRDV2Validator';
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
import { testNumberGroups, testNumberLink, testNumberForm, TestNumberGroup } from './TestNumberPages';

function widget(id: Id, title: string, url: string, form: React.ReactElement, keywords = '') {
    return { id, title, url, form, keywords };
}

type Region = TestNumberGroup['region'];
type DirectoryEntry = {
    name: string;
    country?: string;
    shared?: boolean;
    topics?: string[];
    generate?: ReturnType<typeof widget>;
    validate?: ReturnType<typeof widget>;
};

export const directory: Record<Region, DirectoryEntry[]> = {
    Australia: [
        {
            name: 'Business number (ABN)',
            generate: widget(Id.AUSTRALIAN_BUSINESS_NUMBER_GENERATOR, 'ABN generator', GetAbnGeneratorLink(), <AustralianBusinessNumberGenerator />),
            validate: widget(Id.AUSTRALIAN_BUSINESS_NUMBER_VALIDATOR, 'ABN validator', GetAbnValidatorLink(), <AustralianBusinessNumberValidator />),
        },
        {
            name: 'Company number (ACN)',
            generate: widget(Id.AUSTRALIAN_COMPANY_NUMBER_GENERATOR, 'ACN generator', GetAcnGeneratorLink(), <AustralianCompanyNumberGenerator />),
            validate: widget(Id.AUSTRALIAN_COMPANY_NUMBER_VALIDATOR, 'ACN validator', GetAcnValidatorLink(), <AustralianCompanyNumberValidator />),
        },
        {
            name: 'Tax file number (TFN)',
            generate: widget(Id.AUSTRALIAN_TAX_FILE_NUMBER_GENERATOR, 'TFN generator', GetTfnGeneratorLink(), <AustralianTaxFileNumberGenerator />),
            validate: widget(Id.AUSTRALIAN_TAX_FILE_NUMBER_VALIDATOR, 'TFN validator', GetTfnValidatorLink(), <AustralianTaxFileNumberValidator />),
        },
        {
            name: 'Medicare card',
            generate: widget(Id.AUSTRALIAN_MEDICARE_NUMBER_GENERATOR, 'Medicare card number generator', GetMedicareGeneratorLink(), <AustralianMedicareNumberGenerator />),
            validate: widget(Id.AUSTRALIAN_MEDICARE_NUMBER_VALIDATOR, 'Medicare card number validator', GetMedicareValidatorLink(), <AustralianMedicareNumberValidator />),
        },
        {
            name: 'Bank branch (BSB)',
            validate: widget(Id.AUSTRALIAN_BSB_VALIDATOR, 'BSB validator and lookup', GetAuBsbValidatorLink(), <AustralianBsbValidator />),
        },
    ],
    'New Zealand': [
        {
            name: 'IRD number',
            generate: widget(Id.NEW_ZEALAND_IRD_V2_GENERATOR, 'IRD number generator', GetIrdV2GeneratorLink(), <NewZealandIRDV2Generator />),
            validate: widget(Id.NEW_ZEALAND_IRD_V2_VALIDATOR, 'IRD number validator', GetIrdV2ValidatorLink(), <NewZealandIRDV2Validator />),
        },
        {
            name: 'IRD before April 2026',
            generate: widget(Id.NEW_ZEALAND_IRD_GENERATOR, 'IRD number generator (before April 2026)', GetIrdGeneratorLink(), <NewZealandIRDGenerator />),
            validate: widget(Id.NEW_ZEALAND_IRD_VALIDATOR, 'IRD number validator (before April 2026)', GetIrdValidatorLink(), <NewZealandIRDValidator />),
        },
        {
            name: 'Business number (NZBN)',
            generate: widget(Id.NEW_ZEALAND_BUSINESS_NUMBER_GENERATOR, 'NZBN generator', GetNzbnGeneratorLink(), <NewZealandBusinessNumberGenerator />),
            validate: widget(Id.NEW_ZEALAND_BUSINESS_NUMBER_VALIDATOR, 'NZBN validator', GetNzbnValidatorLink(), <NewZealandBusinessNumberValidator />),
        },
    ],
    'Pacific Islands': [],
    'United Kingdom': [],
    International: [{
        name: 'IBAN',
        validate: widget(Id.IBAN_VALIDATOR, 'IBAN validator', GetIbanValidatorLink(), <IbanValidator />, 'International bank account number'),
    }],
};

for (const group of testNumberGroups) {
    const existing = directory[group.region].find(row => row.name === group.name);
    const entry: DirectoryEntry = existing ?? { name: group.name, country: group.country };
    if (group.pages.some(page => [Id.GST_INVOICE_GENERATOR, Id.PEPPOL_ID_GENERATOR, Id.PEPPOL_PARTY_VALIDATOR, Id.VIN_GENERATOR].includes(page.widgetId))) {
        entry.shared = true;
    }
    for (const page of group.pages) {
        const item = widget(page.widgetId, page.title, testNumberLink(page), testNumberForm(page), page.label + ' ' + page.description);
        if (page.action === 'Generate') entry.generate = item;
        else entry.validate = item;
        if (page.widgetId === Id.NEW_ZEALAND_BANK_ACCOUNT_GENERATOR) {
            entry.validate = widget(Id.NEW_ZEALAND_BANK_ACCOUNT_VALIDATOR, 'NZ bank account validator', GetNzBankAccountValidatorLink(), <NewZealandBankAccountValidator />);
        }
    }
    if (!existing) directory[group.region].push(entry);
}

export function matchesRegion(filter: string, region: string, item: Pick<DirectoryEntry, 'country' | 'shared'>) {
    return !filter || filter === region || filter === item.country ||
        (item.shared && (filter === 'Australia' || filter === 'New Zealand'));
}

export const locations = Object.entries(directory).flatMap(([region, entries]) => [
    region, ...Array.from(new Set(entries.flatMap(entry => entry.country ?? []))).sort(),
]);

export const widgetPairs = new Map<Id, { id: Id; url: string }>();
for (const entry of Object.values(directory).flat()) {
    const { generate, validate } = entry;
    entry.topics = topicsFor((generate ?? validate)!.id);
    if (generate && validate) {
        widgetPairs.set(generate.id, validate);
        widgetPairs.set(validate.id, generate);
    }
}

const regionAliases: Record<string, string> = {
    Australia: 'AU Australian',
    'New Zealand': 'NZ',
    'United Kingdom': 'UK Britain',
};

function words(text: string) {
    return text.toLowerCase().replace(/\blicen[cs]es?\b/g, 'licence').replace(/\bdriv(?:ing|er(?:['’]?s)?)\b/g, 'driver').split(/[^a-z0-9]+/).filter(Boolean);
}

export const widgets = Object.entries(directory).flatMap(([region, entries]) =>
    entries.flatMap(({ name, country, shared, topics = [], generate, validate }) =>
        [generate, validate].flatMap(item => {
            if (!item) return [];
            const action = item === generate ? 'generate generator' : 'validate validator checker';
            const title = words(item.title);
            const aliases = item.id === Id.UK_NATIONAL_INSURANCE_VALIDATOR ? 'NINO' :
                [Id.AUSTRALIAN_DRIVER_LICENCE_GENERATOR, Id.AUSTRALIAN_DRIVER_LICENCE_VALIDATOR].includes(item.id)
                    ? 'NSW VIC QLD WA SA TAS ACT NT DVS' : '';
            const text = [item.title, name, region, regionAliases[region], action, aliases, item.keywords].join(' ');
            // Index both spellings of identifiers such as GTIN-13 and GTIN13.
            const terms = [...words(text), ...words(text.replace(/-/g, ''))];
            return [{ ...item, action: item === generate ? 'generate' : 'validate', region, country, shared, topics, terms, titleWords: title }];
        })
    )
);

export type Widget = typeof widgets[number];
export const widgetsById = new Map(widgets.map(item => [item.id, item]));

export function searchWidgets(query: string) {
    const tokens = words(query);
    if (!tokens.length) return [];
    const matches = (terms: string[]) => tokens.every(token => terms.some(term => term.startsWith(token)));
    return widgets.filter(item => matches(item.terms))
        .sort((a, b) => Number(matches(b.titleWords)) - Number(matches(a.titleWords)));
}
