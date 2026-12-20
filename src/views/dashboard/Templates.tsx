import React from 'react';
import Icon from '../../components/Icon';
import { EnumWidgetId as Id } from '../../@types/Widget';
import { Layout, Section } from './layout';

type Template = {
    title: string;
    icon: React.ComponentProps<typeof Icon>['name'];
    hint: string;
    sections: Section[];
};

export const templates: Template[] = [
    {
        title: 'Australian payroll', icon: 'payroll', hint: 'TFN, super and pay runs',
        sections: [
            { name: 'Tax and super', widgets: [
                Id.AUSTRALIAN_TAX_FILE_NUMBER_GENERATOR,
                Id.AUSTRALIAN_TAX_FILE_NUMBER_VALIDATOR,
                Id.AUSTRALIAN_SUPER_USI_GENERATOR,
                Id.AUSTRALIAN_SUPER_USI_VALIDATOR,
            ] },
            { name: 'Pay runs', widgets: [
                Id.AUSTRALIAN_SUPER_PRN_GENERATOR,
                Id.AUSTRALIAN_SUPER_PRN_VALIDATOR,
                Id.AUSTRALIAN_ABA_RECORD_GENERATOR,
                Id.AUSTRALIAN_ABA_RECORD_VALIDATOR,
            ] },
        ],
    },
    {
        title: 'NZ onboarding', icon: 'person', hint: 'Identity, IRD and bank accounts',
        sections: [
            { name: 'Identity', widgets: [
                Id.NEW_ZEALAND_DRIVER_LICENCE_GENERATOR,
                Id.NEW_ZEALAND_DRIVER_LICENCE_VALIDATOR,
                Id.NEW_ZEALAND_PASSPORT_GENERATOR,
                Id.NEW_ZEALAND_PASSPORT_VALIDATOR,
            ] },
            { name: 'Payroll details', widgets: [
                Id.NEW_ZEALAND_IRD_V2_GENERATOR,
                Id.NEW_ZEALAND_IRD_V2_VALIDATOR,
                Id.NEW_ZEALAND_BANK_ACCOUNT_GENERATOR,
                Id.NEW_ZEALAND_BANK_ACCOUNT_VALIDATOR,
            ] },
        ],
    },
    {
        title: 'Supplier checks', icon: 'business', hint: 'ABN, ACN and invoicing',
        sections: [
            { name: 'Business details', widgets: [
                Id.AUSTRALIAN_COMPANY_PAIR_GENERATOR,
                Id.AUSTRALIAN_COMPANY_PAIR_VALIDATOR,
                Id.NEW_ZEALAND_BUSINESS_NUMBER_GENERATOR,
                Id.NEW_ZEALAND_BUSINESS_NUMBER_VALIDATOR,
            ] },
            { name: 'Invoicing', widgets: [
                Id.PEPPOL_ID_GENERATOR,
                Id.PEPPOL_ID_VALIDATOR,
                Id.GST_INVOICE_GENERATOR,
                Id.GST_INVOICE_VALIDATOR,
            ] },
        ],
    },
    {
        title: 'Banking & payments', icon: 'banking', hint: 'BSB, BPAY and IBAN',
        sections: [
            { name: 'Domestic payments', widgets: [
                Id.AUSTRALIAN_BSB_GENERATOR,
                Id.AUSTRALIAN_BSB_VALIDATOR,
                Id.AUSTRALIAN_BPAY_CRN_GENERATOR,
                Id.AUSTRALIAN_BPAY_CRN_VALIDATOR,
            ] },
            { name: 'International payments', widgets: [
                Id.BIC_GENERATOR,
                Id.BIC_VALIDATOR,
                Id.IBAN_GENERATOR,
                Id.IBAN_VALIDATOR,
            ] },
        ],
    },
];

export default function Templates({ onPreview }: { onPreview: (title: string, layout: Layout) => void }) {
    return (
        <section id="dashboard-templates" aria-label="Dashboard templates" className="mb-7">
            <h2 className="mb-3 text-lg font-bold tracking-tight text-slate-900">Start with a template</h2>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                {templates.map(({ title, icon, sections, hint }) => (
                    <button key={title} type="button" className="dashboard-template" aria-label={'Preview ' + title}
                        onClick={() => onPreview(title, { version: 1, compact: false, sections })}>
                        <span className="dashboard-symbol"><Icon name={icon} size={20} /></span>
                        <span className="grow">
                            <span className="block font-semibold text-gray-900">{title}</span>
                            <span className="block mt-0.5 text-xs text-gray-600">{hint}</span>
                        </span>
                        <Icon name="next" size={15} />
                    </button>
                ))}
            </div>
        </section>
    );
}
