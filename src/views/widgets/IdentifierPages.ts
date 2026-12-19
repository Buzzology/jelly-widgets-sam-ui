import { EnumWidgetId as Id } from '../../@types/Widget';
import type { Group } from './BusinessNumberPages';

const options = (...values: string[]): [string, string][] => values.map(value => [value, value]);
const states: Group['choice'] = ['State or territory', options('NSW', 'VIC', 'QLD', 'ACT', 'NT', 'SA', 'TAS', 'WA')];
const au = 'Australia', nz = 'New Zealand', uk = 'United Kingdom', global = 'International';
const personal = ['Surname (optional)', 'Initials (optional)', 'Date of birth (YYYY-MM-DD, optional)'];

export const identifierGroups: Group[] = [
    {
        region: au, name: 'Australian driver licence and card', slug: 'australian-driver-licence',
        generate: Id.AUSTRALIAN_DRIVER_LICENCE_GENERATOR, validate: Id.AUSTRALIAN_DRIVER_LICENCE_VALIDATOR,
        description: 'Check the two number fields used for an Australian driver licence by issuing state or territory.',
        label: 'State, licence and card', choice: states, fields: ['State or territory', 'Licence number', 'Card number'], format: true,
        help: 'The licence number identifies the driver and the card number identifies the card. Both fields follow the RapidID DVS input formats for the issuing jurisdiction.',
    },
    {
        region: au, name: 'Australian vehicle registration', slug: 'australian-vehicle-registration',
        generate: Id.AUSTRALIAN_REGISTRATION_GENERATOR, validate: Id.AUSTRALIAN_REGISTRATION_VALIDATOR,
        description: 'Compare a standard passenger number plate with its state or territory of registration.',
        label: 'State and registration', choice: states, fields: ['State or territory', 'Registration plate'], format: true,
        help: 'Covers common general issue passenger plates. The plate can include spaces, dots or hyphens.',
    },
    {
        region: au, name: 'Australian postcode and state', slug: 'australian-postcode-state',
        generate: Id.AUSTRALIAN_POSTCODE_GENERATOR, validate: Id.AUSTRALIAN_POSTCODE_VALIDATOR,
        description: 'Check a four-digit postcode against Australian postal routing ranges.',
        label: 'State and postcode', choice: states, fields: ['State or territory', 'Postcode'], format: true,
        help: 'Keep leading zeroes for ACT and NT codes. The check uses broad routing ranges, with shared routes for 2620 and 0872. Locality boundaries can differ.',
    },
    {
        region: au, name: 'Centrelink CRN', slug: 'centrelink-crn',
        generate: Id.AUSTRALIAN_CENTRELINK_GENERATOR, validate: Id.AUSTRALIAN_CENTRELINK_VALIDATOR,
        description: 'Work with a Centrelink Customer Reference Number for benefits and concession forms.',
        label: 'Centrelink CRN', format: true,
        help: 'Nine digits followed by one letter. Spaces between the three groups of digits are optional.',
    },
    {
        region: au, name: 'Unique Student Identifier (USI)', slug: 'australian-student-usi',
        generate: Id.AUSTRALIAN_STUDENT_USI_GENERATOR, validate: Id.AUSTRALIAN_STUDENT_USI_VALIDATOR,
        description: 'Check the character set used for education and training enrolments.',
        label: 'Student USI', format: true,
        help: 'The student USI contains ten uppercase letters and digits. The letters I and O and the digits 0 and 1 are excluded. This checks length and characters.',
    },
    {
        region: au, name: 'Australian Registered Body Number (ARBN)', slug: 'australian-registered-body-number',
        generate: Id.AUSTRALIAN_ARBN_GENERATOR, validate: Id.AUSTRALIAN_ARBN_VALIDATOR,
        description: 'Check a registered body number for company onboarding.',
        label: 'ARBN', help: 'ASIC uses the same check digit calculation for ARBNs and ACNs. The nine digits can be grouped in threes.',
    },
    {
        region: au, name: 'Australian director ID', slug: 'australian-director-id',
        generate: Id.AUSTRALIAN_DIRECTOR_ID_GENERATOR, validate: Id.AUSTRALIAN_DIRECTOR_ID_VALIDATOR,
        description: 'Check the country prefix and length of a director identification number.',
        label: 'Director ID', format: true, help: 'The 15-digit director ID begins with the Australian country code 036. The format check covers the prefix and digit count.',
    },
    {
        region: au, name: 'NDIS participant number', slug: 'ndis-participant-number',
        generate: Id.AUSTRALIAN_NDIS_GENERATOR, validate: Id.AUSTRALIAN_NDIS_VALIDATOR,
        description: 'Check the participant number entered in the NDIS provider portal.',
        label: 'NDIS number', format: true, help: 'Enter nine digits starting with 43, without spaces.',
    },
    {
        region: au, name: 'DVA file number', slug: 'dva-file-number',
        generate: Id.AUSTRALIAN_DVA_GENERATOR, validate: Id.AUSTRALIAN_DVA_VALIDATOR,
        description: 'Work with Department of Veterans’ Affairs file references for veterans and dependants.',
        label: 'DVA file number', format: true, choice: ['Cardholder', [['veteran', 'Veteran'], ['dependant', 'Dependant']]],
        help: 'The AIHW field contains a state letter, a seven-character war code and number, and an optional segment character for a dependant.',
    },
    {
        region: au, name: 'CHESS HIN', slug: 'chess-hin',
        generate: Id.AUSTRALIAN_HIN_GENERATOR, validate: Id.AUSTRALIAN_HIN_VALIDATOR,
        description: 'Check the Holder Identification Number for a CHESS sponsored shareholding.',
        label: 'HIN', format: true, help: 'The HIN has ten digits. Share registries commonly display an X before the number.',
    },
    {
        region: au, name: 'Shareholder SRN', slug: 'shareholder-srn',
        generate: Id.AUSTRALIAN_SRN_GENERATOR, validate: Id.AUSTRALIAN_SRN_VALIDATOR,
        description: 'Check a Securityholder Reference Number for issuer sponsored shares.',
        label: 'SRN', format: true, choice: ['Registry prefix', options('I', 'C', 'N', 'L')],
        help: 'The reference has up to eleven digits. The checker also accepts a leading I, C, N or L.',
    },
    {
        region: au, name: 'Australian passport number', slug: 'australian-passport-number',
        generate: Id.AUSTRALIAN_PASSPORT_GENERATOR, validate: Id.AUSTRALIAN_PASSPORT_VALIDATOR,
        description: 'Check Australian passport numbers with a single letter or a P series prefix.',
        label: 'Australian passport number', format: true, choice: ['Prefix', options('PA', 'PB', 'N')],
        help: 'Enter seven digits after A, C, D, E, F, N, U, X, PA to PF, PU, PW, PX or PZ.',
    },
    {
        region: nz, name: 'NZ passport number', slug: 'new-zealand-passport-number',
        generate: Id.NEW_ZEALAND_PASSPORT_GENERATOR, validate: Id.NEW_ZEALAND_PASSPORT_VALIDATOR,
        description: 'Check either New Zealand passport number layout.',
        label: 'NZ passport number', format: true, choice: ['Prefix', [['two', 'Two letters'], ['one', 'One letter']]],
        help: 'The eight characters comprise two letters and six digits or a single letter and seven digits.',
    },
    {
        region: nz, name: 'ACC45 claim number', slug: 'new-zealand-acc45',
        generate: Id.NEW_ZEALAND_ACC45_GENERATOR, validate: Id.NEW_ZEALAND_ACC45_VALIDATOR,
        description: 'Exercise the original and newer ACC45 claim formats.',
        label: 'ACC45 number', format: true,
        choice: ['Claim format', [['original', 'AB12345'], ['paper', '12345AB'], ['electronic', '1234ABC']]],
        help: 'Electronic claims support all three layouts. New paper forms use five digits followed by two letters.',
    },
    {
        region: nz, name: 'Work and Income client number', slug: 'new-zealand-msd-client-number',
        generate: Id.NEW_ZEALAND_MSD_GENERATOR, validate: Id.NEW_ZEALAND_MSD_VALIDATOR,
        description: 'Check the Ministry of Social Development (MSD) client reference used by MyMSD and WINZ.',
        label: 'Client number', format: true, help: 'Enter all nine digits without spaces.',
    },
    {
        region: nz, name: 'NZ company number', slug: 'new-zealand-company-number',
        generate: Id.NEW_ZEALAND_COMPANY_GENERATOR, validate: Id.NEW_ZEALAND_COMPANY_VALIDATOR,
        description: 'Distinguish a Companies Office registration number from the longer NZBN.',
        label: 'NZ company number', format: true, help: 'This field accepts a positive registration number of up to seven digits. The separate NZBN has thirteen digits.',
    },
    {
        region: nz, name: 'NZ postcode', slug: 'new-zealand-postcode',
        generate: Id.NEW_ZEALAND_POSTCODE_GENERATOR, validate: Id.NEW_ZEALAND_POSTCODE_VALIDATOR,
        description: 'Check the four-digit field in New Zealand postal addresses.',
        label: 'NZ postcode', format: true, help: 'Keep all four digits including any leading zeroes. The check covers the field format.',
    },
    {
        region: nz, name: 'NZ bank account suffix', slug: 'new-zealand-bank-account-suffix',
        generate: Id.NEW_ZEALAND_BANK_SUFFIX_GENERATOR, validate: Id.NEW_ZEALAND_BANK_SUFFIX_VALIDATOR,
        description: 'Compare the suffix in bank display and Inland Revenue file formats.',
        label: 'Account suffix', format: true, choice: ['Field width', [['2', 'Two digits'], ['3', 'Three digits'], ['4', 'Four digits (IRD)']]],
        help: 'Enter the final group of the account number. Leading zeroes pad a two-digit suffix to three or four positions.',
    },
    {
        region: nz, name: 'NZ vehicle registration', slug: 'new-zealand-vehicle-registration',
        generate: Id.NEW_ZEALAND_REGISTRATION_GENERATOR, validate: Id.NEW_ZEALAND_REGISTRATION_VALIDATOR,
        description: 'Check the current and earlier New Zealand general issue passenger plate layouts.',
        label: 'Registration plate', format: true, choice: ['Series', [['current', 'Three letters'], ['earlier', 'Two letters']]],
        help: 'The three-letter series starts at AAA104 and excludes I, O, V and X in the standard pattern. Older plates have two letters and up to four digits.',
    },
    {
        region: uk, name: 'Great Britain driving licence', slug: 'gb-driving-licence',
        generate: Id.GB_DRIVER_LICENCE_GENERATOR, validate: Id.GB_DRIVER_LICENCE_VALIDATOR,
        description: 'Check the 16-character DVLA driver number and compare the encoded name and birth date.',
        label: 'GB driver number', format: true, generatorFields: personal, fields: ['GB driver number', ...personal],
        choice: ['Month encoding', [['plain', 'Calendar month'], ['offset', 'Calendar month + 50']]],
        help: 'Omit the two-digit issue number. Leave all three personal fields blank or supply them together. The comparison uses the first five surname letters, initials and two-digit year.',
    },
    {
        region: uk, name: 'Northern Ireland driving licence', slug: 'northern-ireland-driving-licence',
        generate: Id.NORTHERN_IRELAND_DRIVER_LICENCE_GENERATOR, validate: Id.NORTHERN_IRELAND_DRIVER_LICENCE_VALIDATOR,
        description: 'Check a Northern Ireland DVA driver number.',
        label: 'NI driver number', format: true, help: 'The driver number in field 5 of the Northern Ireland photocard contains eight digits.',
    },
    {
        region: uk, name: 'Great Britain vehicle registration', slug: 'gb-vehicle-registration',
        generate: Id.GB_REGISTRATION_GENERATOR, validate: Id.GB_REGISTRATION_VALIDATOR,
        description: 'Read the age code from a UK number plate in the GB format introduced in 2001.',
        label: 'Registration plate', format: true, help: 'Enter two local tag letters, two age digits and three letters. The space before the final letters is optional.',
    },
    {
        region: uk, name: 'UK Unique Taxpayer Reference (UTR)', slug: 'uk-utr',
        generate: Id.UK_UTR_GENERATOR, validate: Id.UK_UTR_VALIDATOR,
        description: 'Check a Self Assessment or Corporation Tax UTR against the HMRC check digit.',
        label: 'UTR', input: 'Last nine digits (optional)', help: 'The first of the ten digits is calculated from the remaining nine using HMRC’s modulus 11 rule.',
    },
    {
        region: global, name: 'Singapore NRIC and FIN', slug: 'singapore-nric-fin', country: 'Singapore',
        generate: Id.SINGAPORE_ID_GENERATOR, validate: Id.SINGAPORE_ID_VALIDATOR,
        description: 'Check the structure of an NRIC or Foreign Identification Number.',
        label: 'NRIC or FIN', format: true, choice: ['Prefix', options('S', 'T', 'F', 'G', 'M')],
        help: 'An NRIC starts with S or T and a FIN starts with F, G or M. The format check covers the prefix, seven digits and a final letter.',
    },
    {
        region: global, name: 'Singapore UEN', slug: 'singapore-uen', country: 'Singapore',
        generate: Id.SINGAPORE_UEN_GENERATOR, description: 'Generate a Unique Entity Number in one of the three Singapore formats.',
        label: 'Unique Entity Number', choice: ['Entity type', [['business', 'Business'], ['company', 'Local company'], ['other', 'Other entity']]],
        help: 'Businesses have a nine-character format. Local companies and other entities use ten characters, including a year or year code.',
    },
    {
        region: global, name: 'Vehicle identification number (VIN)', slug: 'vin',
        generate: Id.VIN_GENERATOR, validate: Id.VIN_VALIDATOR,
        description: 'Check a VIN for vehicle registration, insurance and fleet records.',
        label: 'VIN', rules: [['check', 'Position nine check digit'], ['shape', '17-character format only']],
        help: 'VINs exclude I, O and Q. The generator calculates position nine using the US check digit rule. Choose the format check for vehicles that use a different convention.',
    },
    {
        region: global, name: 'Passport MRZ', slug: 'passport-mrz',
        generate: Id.PASSPORT_MRZ_GENERATOR, validate: Id.PASSPORT_MRZ_VALIDATOR,
        description: 'Check the two machine-readable lines on a TD3 passport.',
        label: 'Passport MRZ', choice: ['Issuer code', options('AUS', 'NZL', 'GBR', 'SGP', 'FJI', 'TON', 'VUT', 'WSM', 'PNG', 'SLB', 'COK')],
        help: 'Use two lines of 44 characters and a document number of up to nine characters. Checks include the date fields, individual check digits and composite digit.',
    },
    {
        region: global, name: 'ISIN', slug: 'isin',
        generate: Id.ISIN_GENERATOR, validate: Id.ISIN_VALIDATOR,
        description: 'Calculate the check digit of an International Securities Identification Number.',
        label: 'ISIN', input: 'First 11 characters (optional)', choice: ['Generated prefix', options('AU', 'NZ', 'GB', 'US', 'SG', 'XS')],
        help: 'The two-letter prefix and nine-character security code are expanded into digits for the Luhn calculation. A supplied base includes its own prefix.',
    },
    {
        region: global, name: 'Legal Entity Identifier (LEI)', slug: 'lei',
        generate: Id.LEI_GENERATOR, validate: Id.LEI_VALIDATOR,
        description: 'Calculate the final two digits of a 20-character LEI.',
        label: 'LEI', input: 'First 18 characters (optional)', help: 'The issuer and entity fields use uppercase letters and digits. The final two digits use MOD 97-10.',
    },
    {
        region: global, name: 'CUSIP', slug: 'cusip',
        generate: Id.CUSIP_GENERATOR, validate: Id.CUSIP_VALIDATOR,
        description: 'Check a North American security identifier.',
        label: 'CUSIP', input: 'First eight characters (optional)', help: 'Enter a six-character issuer and two-character issue. The ninth character is a decimal check digit.',
    },
    {
        region: global, name: 'SEDOL', slug: 'sedol',
        generate: Id.SEDOL_GENERATOR, validate: Id.SEDOL_VALIDATOR,
        description: 'Check a Stock Exchange Daily Official List security code.',
        label: 'SEDOL', input: 'First six characters (optional)', help: 'The six-character body can be numeric or start with a consonant. The final digit completes the weighted checksum.',
    },
    {
        region: global, name: 'ISBN-10', slug: 'isbn-10',
        generate: Id.ISBN_10_GENERATOR, validate: Id.ISBN_10_VALIDATOR,
        description: 'Check a ten-character book identifier including the X check digit.',
        label: 'ISBN-10', input: 'First nine digits (optional)', help: 'Enter the ISBN without separators. X represents a check value of ten.',
    },
    {
        region: global, name: 'ISBN-13', slug: 'isbn-13',
        generate: Id.ISBN_13_GENERATOR, validate: Id.ISBN_13_VALIDATOR,
        description: 'Check the book prefix and check digit of a 13-digit ISBN.',
        label: 'ISBN-13', input: 'First twelve digits (optional)', help: 'Enter digits without separators. The prefix is 978 or 979, excluding 9790 for music publications.',
    },
    {
        region: global, name: 'ISSN', slug: 'issn',
        generate: Id.ISSN_GENERATOR, validate: Id.ISSN_VALIDATOR,
        description: 'Check the International Standard Serial Number of a journal or periodical.',
        label: 'ISSN', input: 'First seven digits (optional)', help: 'Seven digits are followed by a modulus 11 check digit or X. A hyphen after the first four digits is optional.',
    },
    {
        region: global, name: 'GS1 GRAI', slug: 'gs1-grai',
        generate: Id.GRAI_GENERATOR, validate: Id.GRAI_VALIDATOR,
        description: 'Check a Global Returnable Asset Identifier for pallets, crates and reusable equipment.',
        label: 'GRAI', input: 'First twelve digits (optional)', choice: ['Serial', [['serial', 'Include serial'], ['type', 'Asset type only']]],
        help: 'Use the 13-digit key followed by an optional serial of up to 16 characters. Omit the 8003 application identifier and carrier padding.',
    },
    {
        region: global, name: 'GS1 GIAI', slug: 'gs1-giai',
        generate: Id.GIAI_GENERATOR, validate: Id.GIAI_VALIDATOR,
        description: 'Check a Global Individual Asset Identifier for fixed assets and equipment.',
        label: 'GIAI', input: 'Company prefix (optional)', format: true,
        help: 'Use a numeric GS1 company prefix followed by an asset reference, up to 30 characters altogether. Omit the 8004 application identifier.',
    },
    {
        region: global, name: 'eSIM EID', slug: 'esim-eid',
        generate: Id.EID_GENERATOR, validate: Id.EID_VALIDATOR,
        description: 'Calculate the two check digits of a 32-digit embedded SIM identifier.',
        label: 'EID', input: 'First thirty digits (optional)', help: 'The EID identifies the eUICC. Its two check digits use the remainder of a division by 97.',
    },
    {
        region: global, name: 'SIM ICCID', slug: 'sim-iccid',
        generate: Id.ICCID_GENERATOR, validate: Id.ICCID_VALIDATOR,
        description: 'Check a 19-digit telecom SIM card number.',
        label: 'ICCID', input: 'First eighteen digits (optional)', help: 'This E.118 layout starts with 89 and ends with a Luhn check digit.',
    },
    {
        region: global, name: 'MAC address', slug: 'mac-address',
        generate: Id.MAC_GENERATOR, validate: Id.MAC_VALIDATOR,
        description: 'Generate a locally administered unicast address or inspect a 48-bit network address.',
        label: 'MAC address', format: true, choice: ['Notation', [[':', 'Colons'], ['-', 'Hyphens'], ['.', 'Dotted groups'], ['plain', 'No separators']]],
        help: 'The first octet identifies group or unicast addressing and the local administration bit.',
    },
    {
        region: global, name: 'UUID v4 (GUID)', slug: 'uuid-v4',
        generate: Id.UUID_GENERATOR, validate: Id.UUID_VALIDATOR,
        description: 'Generate a random version 4 UUID or check the version and variant of a GUID.',
        label: 'UUID v4', format: true, help: 'Use the 8-4-4-4-12 hexadecimal layout. The third group starts with 4 and the fourth with 8, 9, A or B.',
    },
];

const pacific: [string, string, string, Id, Id, string][] = [
    ['Vanuatu', 'TIN', 'vanuatu-tin', Id.VANUATU_TIN_GENERATOR, Id.VANUATU_TIN_VALIDATOR, 'six'],
    ['Papua New Guinea', 'TIN', 'papua-new-guinea-tin', Id.PAPUA_NEW_GUINEA_TIN_GENERATOR, Id.PAPUA_NEW_GUINEA_TIN_VALIDATOR, 'nine'],
    ['Solomon Islands', 'Customs TIN', 'solomon-islands-tin', Id.SOLOMON_ISLANDS_TIN_GENERATOR, Id.SOLOMON_ISLANDS_TIN_VALIDATOR, 'six'],
    ['Cook Islands', 'RMD number', 'cook-islands-rmd', Id.COOK_ISLANDS_RMD_GENERATOR, Id.COOK_ISLANDS_RMD_VALIDATOR, 'five'],
];

for (const [country, label, slug, generate, validate, length] of pacific) {
    identifierGroups.push({
        region: 'Pacific Islands', country, name: country + ' ' + label, slug, generate, validate, label, format: true,
        description: country === 'Vanuatu' ? 'Check the six-digit tax number shown on the Vanuatu driver licence.' :
            'Check the ' + length + '-digit tax reference used in ' + (country === 'Cook Islands' || country === 'Solomon Islands' ? 'the ' : '') + country + '.',
        help: 'Enter ' + length + ' digits without separators, including any leading zeroes.',
    });
}
