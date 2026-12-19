import { EnumWidgetId as Id } from '../../@types/Widget';
import type { TestNumberGroup, TestNumberPage } from './TestNumberPages';
import { identifierGroups } from './IdentifierPages';

export type Group = {
    country?: string;
    generatorFields?: string[];
    rules?: [string, string][];
    region: TestNumberGroup['region'];
    name: string;
    slug: string;
    description: string;
    generate?: Id;
    validate?: Id;
    label: string;
    help: string;
    input?: string;
    choice?: [string, [string, string][]];
    fields?: string[];
    format?: boolean;
};

const options = (...values: string[]): [string, string][] => values.map(value => [value, value]);
const banks: [string, string][] = [['01', 'ANZ'], ['02', 'BNZ'], ['03', 'Westpac'], ['12', 'ASB'], ['38', 'Kiwibank']];
const bpay = options('MOD10V01', 'W17M971F1');
const au = 'Australia', nz = 'New Zealand', uk = 'United Kingdom', global = 'International';

const groups: Group[] = [
    {
        region: au, name: 'Matching ABN and ACN', slug: 'australian-abn-acn-pair',
        description: 'Find a mismatch even when the company ABN and ACN each pass their own checksum.',
        validate: Id.AUSTRALIAN_COMPANY_PAIR_VALIDATOR, label: 'ABN and ACN pair', fields: ['Company ABN', 'ACN'],
        help: 'Both identifiers must pass their own checksum. For a company pair, the ACN must also match the last nine digits of the ABN.',
    },
    {
        region: au, name: 'Superannuation USI', slug: 'australian-superannuation-usi',
        description: 'Test the 14-digit fund and product identifier used in payroll onboarding.',
        generate: Id.AUSTRALIAN_SUPER_USI_GENERATOR, validate: Id.AUSTRALIAN_SUPER_USI_VALIDATOR,
        label: 'ABN-based USI', input: 'Fund ABN (optional)',
        help: 'The ABN-based Unique Superannuation Identifier combines the fund’s ABN with a three-digit product code. This checks the ABN checksum and the product code format.',
    },
    {
        region: au, name: 'SuperStream payment reference (PRN)', slug: 'superstream-payment-reference',
        description: 'Reconcile payment references between a contribution message and a bank transaction.',
        generate: Id.AUSTRALIAN_SUPER_PRN_GENERATOR, validate: Id.AUSTRALIAN_SUPER_PRN_VALIDATOR,
        label: 'Payment reference number', format: true, input: 'Payer ABN for composite references (optional)',
        choice: ['Reference type', [['composite', 'Composite · ABN and seven digits'], ['custom', 'Custom · 18 characters']]],
        help: 'Match a SuperStream contribution to a non-BPAY payment. This profile accepts 18 letters, digits or underscores. Composite references begin with the payer’s ABN.',
    },
    {
        region: au, name: 'Australian phone number', slug: 'australian-phone-number',
        description: 'Check phone numbers in national and international formats, including 13 and 1800 services.',
        validate: Id.AUSTRALIAN_PHONE_NUMBER_VALIDATOR, label: 'Phone number', format: true,
        help: 'Check Australian landlines, 04 and 05 mobiles, 13, 1300 and 1800 numbers. Landlines and mobiles can use a domestic prefix or +61.',
    },
    {
        region: au, name: 'ABA payment record', slug: 'australian-aba-payment-record',
        description: 'Check field positions and padding in a single Australian Direct Entry detail line.',
        generate: Id.AUSTRALIAN_ABA_RECORD_GENERATOR, validate: Id.AUSTRALIAN_ABA_RECORD_VALIDATOR,
        label: 'Direct Entry detail record', input: 'Amount in dollars (optional)', format: true,
        choice: ['Transaction', [['50', '50 · Credit'], ['53', '53 · Pay'], ['13', '13 · Debit']]],
        help: 'Work with one 120-character type 1 record. Preserve the spaces when copying it. Checks cover the BSB layout, account padding, transaction code, amount in cents and fixed text fields.',
    },
    {
        region: au, name: 'Bank branch (BSB)', slug: 'australian-bsb', generate: Id.AUSTRALIAN_BSB_GENERATOR,
        description: 'Choose a bank or state to get a branch code from the existing BSB directory.',
        label: 'Australian BSB', choice: ['Bank or state', [['any', 'All branches'], ...options('ANZ', 'CBA', 'NAB', 'WBC', 'ACT', 'NSW', 'NT', 'QLD', 'SA', 'TAS', 'VIC', 'WA')]],
        help: 'Select a BSB from the bundled AusPayNet directory by bank mnemonic or state. Entries marked as closed or merged are excluded.',
    },
    {
        region: au, name: 'PBS prescriber number', slug: 'australian-pbs-prescriber',
        description: 'Work with the seven-digit Pharmaceutical Benefits Scheme prescriber number.',
        generate: Id.AUSTRALIAN_PBS_PRESCRIBER_GENERATOR, validate: Id.AUSTRALIAN_PBS_PRESCRIBER_VALIDATOR,
        label: 'PBS prescriber number', input: 'Six-digit stem (optional)',
        help: 'A prescriber number has six stem digits and one check digit. The legacy leading-zero calculation uses modulus 11. A remainder of 10 has no single decimal check digit.',
    },
    {
        region: au, name: 'BPAY customer reference (CRN)', slug: 'bpay-customer-reference',
        description: 'Test biller-specific check digits with a numeric customer or invoice reference.',
        generate: Id.AUSTRALIAN_BPAY_CRN_GENERATOR, validate: Id.AUSTRALIAN_BPAY_CRN_VALIDATOR,
        label: 'Customer reference number', input: 'Base reference (optional)', choice: ['Check-digit rule', bpay],
        help: 'Choose the rule used by the biller. MOD10V01 adds one check digit and W17M971F1 adds two. The base reference can contain one to 18 digits, including leading zeroes.',
    },
    {
        region: nz, name: 'NZ phone number', slug: 'new-zealand-phone-number',
        description: 'Check New Zealand landline, mobile and freephone number formats.',
        validate: Id.NEW_ZEALAND_PHONE_NUMBER_VALIDATOR, label: 'Phone number', format: true,
        help: 'Check geographic, 02 mobile and non-geographic, 0800 and 0508 freephone formats. Use the national number or replace the leading zero with +64.',
    },
    {
        region: nz, name: 'IRD payment details', slug: 'new-zealand-ird-payment',
        description: 'Prepare the particulars and payment code fields for a New Zealand tax payment.',
        generate: Id.NEW_ZEALAND_IRD_PAYMENT_GENERATOR, validate: Id.NEW_ZEALAND_IRD_PAYMENT_VALIDATOR,
        label: 'Particulars and payment code', input: 'IRD number (optional)', fields: ['Particulars', 'Payment code and period'],
        choice: ['Payment type', options('GST', 'EMP', 'INC', 'GAP', 'ARR', 'COL', 'KSS', 'LGL', 'NCP', 'RUL', 'SBC', 'FTR')],
        help: 'For an IRD direct credit, particulars contain nine digits. The generator pads eight-digit IRD numbers with a zero. GST, EMP, INC and GAP include a period end in DDMMYYYY format. The other listed codes omit it.',
    },
    {
        region: nz, name: 'NZ domestic payment record', slug: 'new-zealand-domestic-payment',
        description: 'Test an individual payee row in the ANZ New Zealand domestic payment format.',
        generate: Id.NEW_ZEALAND_DOMESTIC_PAYMENT_GENERATOR, validate: Id.NEW_ZEALAND_DOMESTIC_PAYMENT_VALIDATOR,
        label: 'ANZ NZ domestic payment row', choice: ['Payee bank', banks], input: 'Amount in dollars (optional)',
        help: 'Use one comma-separated row in ANZ NZ domestic format. Amount, account and payee name come first, then the payer and payee reference, analysis code and particulars. Retain commas for empty fields.',
    },
    {
        region: nz, name: 'NZBN organisation part', slug: 'nzbn-organisation-part',
        description: 'Use a distinct location identifier for a branch or department of a New Zealand business.',
        generate: Id.NEW_ZEALAND_ORGANISATION_PART_GENERATOR, validate: Id.NEW_ZEALAND_ORGANISATION_PART_VALIDATOR,
        label: 'Organisation part GLN', input: 'First 12 digits (optional)',
        help: 'A location, branch or department can have its own Global Location Number. This profile uses the NZ prefix 94 and checks the GS1 check digit. The parent NZBN is a separate identifier.',
    },
    {
        region: nz, name: 'Bank and branch code', slug: 'new-zealand-bank-branch',
        description: 'Create a six-digit clearing code within a New Zealand bank’s branch ranges.',
        generate: Id.NEW_ZEALAND_BANK_BRANCH_GENERATOR, label: 'NZ bank and branch code', choice: ['Bank', banks],
        help: 'Select a bank to generate a two-digit bank ID and a four-digit branch within one of its supported ranges.',
    },
    {
        region: nz, name: 'NZ Customs client code', slug: 'new-zealand-customs-client',
        description: 'Check the identifier format used for New Zealand commercial importers and exporters.',
        generate: Id.NEW_ZEALAND_CUSTOMS_CLIENT_GENERATOR, validate: Id.NEW_ZEALAND_CUSTOMS_CLIENT_VALIDATOR,
        label: 'Customs client code', format: true,
        help: 'Test the eight-digit and one-letter client code format used in import and export systems. Leading zeroes are preserved.',
    },
    {
        region: nz, name: 'National Student Number (NSN)', slug: 'new-zealand-national-student-number',
        description: 'Work with NZ student identifiers and their modulus 11 check digits.',
        generate: Id.NEW_ZEALAND_NSN_GENERATOR, validate: Id.NEW_ZEALAND_NSN_VALIDATOR,
        label: 'NZ National Student Number', input: 'Base digits (optional)',
        help: 'Check the National Student Number using right-aligned modulus 11 weights. Keep any leading zeroes. A remainder of 10 cannot be represented by one check digit.',
    },
    {
        region: global, name: 'AU and NZ GST invoice', slug: 'au-nz-gst-invoice',
        description: 'Reconcile the net amount, GST and total from a tax-inclusive or tax-exclusive price.',
        generate: Id.GST_INVOICE_GENERATOR, validate: Id.GST_INVOICE_VALIDATOR, label: 'Invoice amounts',
        choice: ['Calculation basis', [['AU net', 'AU · GST exclusive'], ['AU gross', 'AU · GST inclusive'], ['NZ net', 'NZ · GST exclusive'], ['NZ gross', 'NZ · GST inclusive']]],
        input: 'Amount (optional)', fields: ['Basis', 'Net amount', 'GST', 'Gross amount'],
        help: 'Reconcile one standard-rated amount using Australian GST at 10% or New Zealand GST at 15%. Select the input basis to round half cents up from the original net or gross amount.',
    },
    {
        region: global, name: 'AU and NZ Peppol invoice party', slug: 'au-nz-peppol-invoice-party',
        description: 'Compare a trading partner’s business identifier, GST number and Peppol endpoint.',
        validate: Id.PEPPOL_PARTY_VALIDATOR, label: 'Invoice party', fields: ['Country', 'ABN or NZBN', 'GST identifier', 'Peppol endpoint'],
        help: 'Check a buyer or seller who uses their legal identifier as the endpoint. AU uses an ABN and 0151. NZ uses an NZBN and 0088, with a separate IRD number for GST. Australian GST branches must share the parent ABN.',
    },
    {
        region: au, name: 'GST branch and parent ABN', slug: 'australian-gst-branch-match',
        description: 'Check whether an Australian GST branch number belongs under the expected parent ABN.',
        validate: Id.AUSTRALIAN_BRANCH_MATCH_VALIDATOR, label: 'Branch match', fields: ['Parent ABN', 'Full GST branch number'],
        help: 'Compare the parent ABN with the ABN embedded in the 14-digit branch identifier. The final three digits identify the branch.',
    },
    {
        region: global, name: 'Invoice reconciliation reference', slug: 'invoice-payment-reconciliation',
        description: 'Match an invoice to its zero-padded reference in a payment export.',
        generate: Id.INVOICE_REFERENCE_GENERATOR, validate: Id.INVOICE_REFERENCE_VALIDATOR, label: 'Invoice and payment reference',
        input: 'Invoice digits (optional)', choice: ['Reference length', options('12', '18')], fields: ['Invoice number', 'Payment reference'],
        help: 'This reconciliation example uses INV- followed by one to nine digits. The payment reference removes the hyphen and pads the numeric part with leading zeroes to fit the selected field length.',
    },
    {
        region: uk, name: 'UK Companies House number', slug: 'uk-companies-house-number',
        description: 'Test Companies House numbers with leading zeroes and registration prefixes.',
        generate: Id.UK_COMPANY_NUMBER_GENERATOR, validate: Id.UK_COMPANY_NUMBER_VALIDATOR, label: 'Company number', format: true,
        choice: ['Prefix', [['numeric', 'Numeric'], ...options('SC', 'NI', 'OC', 'SO', 'NC', 'LP', 'SL', 'NL', 'FC', 'BR')]],
        help: 'Check eight-digit registrations or a supported two-letter prefix and six digits. Keep leading zeroes when moving company numbers between systems.',
    },
    {
        region: uk, name: 'PAYE payment reference', slug: 'uk-paye-payment-reference',
        description: 'Check a standard PAYE reference or include a tax period for early or late payments.',
        generate: Id.UK_PAYE_REFERENCE_GENERATOR, validate: Id.UK_PAYE_REFERENCE_VALIDATOR, label: 'Accounts Office reference', format: true,
        choice: ['Payment timing', [['standard', 'Standard'], ['period', 'Early or late']]], input: 'Tax period YYMM (optional)',
        help: 'The Accounts Office reference is 13 characters. Early and late payments add the final two digits of the tax year ending and a tax month from 01 to 12. April is month 01.',
    },
    {
        region: uk, name: 'UK phone number', slug: 'uk-phone-number',
        description: 'Check common UK telephone prefixes and convert between domestic and +44 formats.',
        validate: Id.UK_PHONE_NUMBER_VALIDATOR, label: 'UK phone number', format: true,
        help: 'Check common 01 and 02 geographic, 03 national, mobile, 0800 and 0808 ranges. Use a domestic number or international +44 format.',
    },
    {
        region: uk, name: 'UK postcode', slug: 'uk-postcode',
        description: 'Test the letters, digits and spacing of a UK postcode.',
        generate: Id.UK_POSTCODE_GENERATOR, validate: Id.UK_POSTCODE_VALIDATOR, label: 'Postcode', format: true,
        choice: ['Outward code', options('SW1A', 'M1', 'B33', 'EC1A', 'DN55', 'W1A', 'BT1', 'EH1', 'CF10')],
        help: 'Test outward and inward code formats, allowed letters and spacing. The final three characters are a digit and two letters.',
    },
    {
        region: uk, name: 'UK VAT registration number', slug: 'uk-vat-registration-number',
        description: 'Check standard, branch and public-sector UK VAT number formats.',
        generate: Id.UK_VAT_NUMBER_GENERATOR, validate: Id.UK_VAT_NUMBER_VALIDATOR, label: 'VAT registration number',
        choice: ['Series', [['standard', 'Mod 97'], ['parallel', 'Mod 97-55'], ['branch', 'Branch registration'],
            ['government', 'Government department'], ['health', 'Health authority']]],
        help: 'Check nine VAT digits against both checksum series. GB and XI prefixes and three-digit branch suffixes are supported. Public-sector formats use GD000–GD499 or HA500–HA999.',
    },
    ...([
        [8, 'GTIN-8', 'Small retail products', Id.GTIN_8_GENERATOR, Id.GTIN_8_VALIDATOR],
        [12, 'GTIN-12', 'UPC-A retail barcodes', Id.GTIN_12_GENERATOR, Id.GTIN_12_VALIDATOR],
        [14, 'GTIN-14', 'Cartons and trade packaging', Id.GTIN_14_GENERATOR, Id.GTIN_14_VALIDATOR],
        [13, 'GLN', 'Global Location Numbers for suppliers and warehouses', Id.GLN_GENERATOR, Id.GLN_VALIDATOR],
    ] as const).map<Group>(([size, label, purpose, generate, validate]) => ({
        region: global, name: label, slug: label.toLowerCase(), generate, validate, label,
        description: `Calculate or check the final digit of a ${size}-digit ${label}.`,
        input: `First ${size - 1} digits (optional)`,
        help: `${purpose} use this ${size}-digit GS1 identifier. The final digit is the GS1 Mod 10 check digit. Leading zeroes count towards the length.`,
    })),
    {
        region: global, name: 'Shipping container (ISO 6346)', slug: 'iso-6346-container',
        description: 'Test freight container identifiers and their ISO 6346 check digits.',
        generate: Id.FREIGHT_CONTAINER_GENERATOR, validate: Id.FREIGHT_CONTAINER_VALIDATOR, label: 'Container number',
        choice: ['Equipment category', [['U', 'U · Freight container'], ['J', 'J · Detachable equipment'], ['Z', 'Z · Trailer or chassis']]],
        input: 'Three-letter owner prefix (optional)',
        help: 'An ISO 6346 container number combines three owner letters, an equipment category, six serial digits and a check digit.',
    },
    {
        region: global, name: 'IBAN', slug: 'iban', generate: Id.IBAN_GENERATOR, label: 'IBAN',
        description: 'Calculate international check digits for a generated or supplied domestic account.',
        choice: ['Country', [['GB', 'United Kingdom'], ['IE', 'Ireland'], ['DE', 'Germany'], ['NL', 'Netherlands'], ['AT', 'Austria'], ['CH', 'Switzerland'], ['DK', 'Denmark'], ['SE', 'Sweden']]],
        input: 'Domestic account (BBAN, optional)',
        help: 'Generate an IBAN for a supported country or enter its BBAN. This uses the country layout and international MOD 97 check digits. Domestic account checks vary by bank.',
    },
    {
        region: global, name: 'IMEI', slug: 'imei', generate: Id.IMEI_GENERATOR, validate: Id.IMEI_VALIDATOR,
        description: 'Test the device identifier used in mobile network and asset management systems.',
        label: 'IMEI', input: 'First 14 digits (optional)',
        help: 'The International Mobile Equipment Identity has 14 device identifier digits and a Luhn check digit. Use the 15-digit IMEI when testing mobile asset registers.',
    },
];

export const businessGroups: TestNumberGroup[] = [...groups, ...identifierGroups].map(group => {
    const { name, region, label, help, slug } = group;
    const pages: TestNumberPage[] = [];
    if (group.generate) {
        pages.push({
            widgetId: group.generate, action: 'Generate', field: 'value', label, help,
            title: name + (group.generate === Id.GST_INVOICE_GENERATOR ? ' calculator' : ' generator'),
            slug: slug + '-generator', description: group.description,
            choice: group.choice && { name: 'option', label: group.choice[0], options: group.choice[1] },
            fields: group.generatorFields,
            input: group.input ? { name: 'input', label: group.input } : undefined,
            details: data => data.summary,
        });
    }
    if (group.validate) {
        pages.push({
            widgetId: group.validate, action: 'Validate', field: 'value', label, help, fields: group.fields,
            rules: group.validate === Id.AUSTRALIAN_BPAY_CRN_VALIDATOR ? bpay : group.rules,
            title: name + (group.format ? ' format checker' : ' validator'),
            slug: slug + '-validator', description: group.description,
            details: data => String(data.summary),
        });
    }
    return { name, region, country: group.country, pages };
});
