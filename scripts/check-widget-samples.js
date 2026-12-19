// Run from the UI checkout: node scripts/check-widget-samples.js ../widgets-sam
// This development check invokes the local Lambda handler. No HTTP calls or AWS credentials.
const path = require('path');
const assert = require('assert').strict;
const samples = require('../src/views/widgets/widgetSamples.json');
const backend = path.resolve(process.argv[2] || '../widgets-sam', 'src');
const { executeBatchHandler } = require(path.join(backend, 'handlers/post-execute-batch'));
const ids = require(path.join(backend, 'services/widgets/widget-ids'));

const fields = {
    AUSTRALIAN_COMPANY_NUMBER: 'acn',
    AUSTRALIAN_TAX_FILE_NUMBER: 'tfn',
    AUSTRALIAN_BUSINESS_NUMBER: 'abn',
    AUSTRALIAN_MEDICARE_NUMBER: 'medicareNumber',
    AUSTRALIAN_BSB: 'bsb',
    AUSTRALIAN_HEALTHCARE_IDENTIFIER: 'identifier',
    AUSTRALIAN_NMI: 'nmi',
    AUSTRALIAN_MEDICARE_PROVIDER: 'providerNumber',
    AUSTRALIAN_ABN_BRANCH: 'branchNumber',
    NEW_ZEALAND_IRD: 'ird',
    NEW_ZEALAND_IRD_V2: 'ird',
    NEW_ZEALAND_BANK_ACCOUNT: 'accountNumber',
    NEW_ZEALAND_BUSINESS_NUMBER: 'nzbn',
    NEW_ZEALAND_NHI: 'nhi',
    NEW_ZEALAND_BANK_BRANCH: 'code',
    NEW_ZEALAND_HPI: 'hpi',
    NEW_ZEALAND_ICP: 'icp',
    NEW_ZEALAND_DRIVER_LICENCE: 'licence',
    IBAN: 'iban',
    PEPPOL_ID: 'participantId',
    GTIN_13: 'gtin',
    POSTAL_S10: 'trackingNumber',
    SSCC: 'sscc',
    UK_NHS_NUMBER: 'nhsNumber',
    UK_NATIONAL_INSURANCE: 'nino',
    SINGAPORE_UEN: 'uen',
    FIJI_TIN: 'tin',
    BIC: 'bic',
};

async function execute(widgetId, payload) {
    const response = await executeBatchHandler({
        httpMethod: 'POST',
        body: JSON.stringify({ batchId: 'samples', requestItems: [{ widgetId, itemId: 'sample', payload }] }),
    });
    assert.equal(response.statusCode, 200);
    const { responseItems } = JSON.parse(response.body);
    assert.equal(responseItems.length, 1);
    const item = responseItems[0];
    assert.equal(item.widgetId, widgetId);
    assert.equal(item.success, true);
    assert.ok(item.data);
    assert.ok(!item.messages.some(message => message.type === 'ERROR'));
    return item;
}

async function validate(name, value, valid, note) {
    const field = name.endsWith('_PHONE_NUMBER') ? 'number' : fields[name];
    const validator = ids[name + '_VALIDATOR'];
    const input = Number(validator) >= 69 ? 'value' : field;
    assert.ok(input && validator, 'Missing validator mapping for ' + name);
    const { data, messages } = await execute(validator, { [input]: value });
    // Older widgets omit data.valid and report a warning on rejection.
    const warned = messages.some(message => message.type === 'WARNING');
    if (valid) {
        assert.equal(data.valid, true, JSON.stringify(messages));
        if (note && data.type) assert.equal(data.type.toLowerCase(), note.toLowerCase());
    } else {
        assert.ok(data.valid === false || (data.valid === undefined && warned), 'Expected a validation failure');
    }
}

// Check the two reserved phone ranges against the original generators as well.
const areas = {
    AUSTRALIAN_PHONE_NUMBER: ['mobile', '02', '07'],
    UK_PHONE_NUMBER: ['mobile', 'london', 'edinburgh'],
};

async function checkGenerator(name, value, note, index) {
    if (name === 'AUSTRALIAN_COMPANY_PAIR') {
        const acn = value.slice(2);
        assert.equal(note, 'ACN ' + acn);
        await validate('AUSTRALIAN_BUSINESS_NUMBER', value, true);
        await validate('AUSTRALIAN_COMPANY_NUMBER', acn, true);
        await validate(name, value + ' | ' + acn, true);
    } else if (areas[name]) {
        await validate(name, value, true);
        const original = Math.random;
        let i = 0;
        try {
            Math.random = () => ++i / 10;
            const item = await execute(ids[name + '_GENERATOR'], { area: areas[name][index] });
            assert.equal(item.data.number, value);
        } finally {
            Math.random = original;
        }
    } else {
        await validate(name, value, true, note);
    }
}

async function checkSamples() {
    assert.deepEqual(Object.keys(samples).sort(), Object.values(ids).sort());
    const cases = require('../src/components/widgets/generatorCases.json');
    const { profiles } = require(path.join(backend, 'services/widgets/invalid-cases'));
    const totals = { examples: 0, valid: 0, invalid: 0, negativeCases: 0 };
    for (const [key, widgetId] of Object.entries(ids)) {
        const name = key.replace(/_(GENERATOR|VALIDATOR)$/, '');
        const page = samples[widgetId];
        const lists = key.endsWith('_GENERATOR') ? ['examples'] : ['valid', 'invalid'];
        if (key.endsWith('_GENERATOR')) {
            const profile = profiles.get(widgetId);
            assert.deepEqual(cases[widgetId], Object.keys(profile.cases), key);
            for (const testCase of cases[widgetId]) {
                const { data } = await execute(widgetId, { testCase });
                assert.equal(data.testCase, testCase);
                if (data.abn && data.acn) await validate('AUSTRALIAN_COMPANY_PAIR', data.abn + ' | ' + data.acn, false);
                else await validate(name, data[profile.field], false);
                totals.negativeCases++;
            }
        }
        const seen = new Set();
        for (const list of lists) {
            assert.equal(page[list]?.length, list === 'examples' ? 3 : 5, key + ' ' + list);
            for (const [index, sample] of page[list].entries()) {
                const value = typeof sample === 'string' ? sample : sample.value;
                assert.ok(typeof value === 'string' && value.trim() && !seen.has(value), key + ' ' + value);
                seen.add(value);
                try {
                    if (list === 'examples') await checkGenerator(name, value, sample.note, index);
                    else await validate(name, value, list === 'valid', sample.note);
                    totals[list]++;
                } catch (error) {
                    console.error(key, list, value, error.message);
                    process.exitCode = 1;
                }
            }
        }
    }
    console.log('Samples verified against the local handler', totals);
}

checkSamples().catch(error => {
    console.error(error);
    process.exitCode = 1;
});
