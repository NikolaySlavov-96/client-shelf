import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { TEXTS } from '~/constants';

import ButtonGroup from './ButtonGroup';

const current = { label: 'First', value: '1' };
const next = { label: 'Second', value: '2' };
const options = [current, next];
const tabs = [
    { ...current, count: 1 },
    { ...next, count: 0 },
];

describe('ButtonGroup', () => {
    it('exposes the current filter as pressed when the selection changes', () => {
        const props = { ariaLabel: TEXTS.FILTER_ARIA, buttonClassName: '', onSelect: jest.fn(), options };
        const { rerender } = render(<ButtonGroup {...props} activeValue={current.value} role="group" />);
        const group = within(screen.getByRole('group', { name: TEXTS.FILTER_ARIA }));
        expect(group.getByRole('button', { pressed: true }).textContent).toBe(current.label);

        rerender(<ButtonGroup {...props} activeValue={next.value} role="group" />);
        expect(group.getByRole('button', { pressed: true }).textContent).toBe(next.label);
    });

    it('sends the tab value when clicking a count of zero', async () => {
        const user = userEvent.setup();
        const onSelect = jest.fn();
        render(
            <ButtonGroup
                activeValue={current.value}
                ariaLabel={TEXTS.SHELF_ARIA_TABS}
                buttonClassName=""
                onSelect={onSelect}
                options={tabs}
                role="tablist"
            />,
        );
        const group = within(screen.getByRole('tablist', { name: TEXTS.SHELF_ARIA_TABS }));
        const tab = group.getByRole('tab', { selected: false });
        await user.click(within(tab).getByText(String(tabs[1].count)));
        expect(onSelect).toHaveBeenCalledWith(next.value);
    });
});
