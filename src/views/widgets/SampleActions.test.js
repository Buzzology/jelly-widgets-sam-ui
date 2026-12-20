import React from 'react';
import { fireEvent, render, screen, within } from '@testing-library/react';
import { copyRows } from './sampleWorkbook';
import WidgetSamples from './WidgetSamples';
import WidgetField from '../../components/widgets/WidgetField';
import samples from './widgetSamples.json';

test('copy all keeps the five inputs in source order with original padding', async () => {
    const previous = navigator.clipboard;
    const writeText = jest.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText } });
    try {
        render(<WidgetSamples widgetId="76" />);
        const valid = within(screen.getByRole('region', { name: 'Sample valid ' + samples['76'].label }));
        fireEvent.click(valid.getByRole('button', { name: 'Copy all' }));
        expect(await valid.findByText('Copied')).toBeVisible();
        expect(writeText).toHaveBeenCalledWith(samples['76'].valid.join('\n'));
        expect(copyRows(['first\nsecond', 'another'])).toBe('"first\nsecond"\nanother');
    } finally {
        Object.defineProperty(navigator, 'clipboard', { configurable: true, value: previous });
    }
});

test('column inspection keeps the submitted record and editable field unmodified', () => {
    const value = samples['75'].examples[0];
    const onRun = jest.fn(), onChange = jest.fn();
    render(<WidgetField id="detail" value={value} label="Detail" record="aba" onRun={onRun} onChange={onChange} />);
    fireEvent.click(screen.getByText(/Spaces and positions/));
    expect(screen.getByText('31–62')).toBeVisible();
    expect(screen.getByText(/EXAMPLE·TRADING·/)).toBeVisible();
    expect(screen.getByLabelText('Detail')).toHaveValue(value);
    expect(onRun).not.toHaveBeenCalled();
    expect(onChange).not.toHaveBeenCalled();
});
