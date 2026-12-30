import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { Button } from '~/component/atoms';

import { t, TEXTS } from '~/constants';

import StatusHistoryPopover from './StatusHistoryPopover';

const intervals = [{ changedAt: null, setAt: '2025-01-01T10:00:00Z' }];
const trigger = <Button label={TEXTS.DETAIL_HISTORY_TITLE} />;
const history = <StatusHistoryPopover intervals={intervals}>{trigger}</StatusHistoryPopover>;

describe('StatusHistoryPopover', () => {
    afterEach(() => {
        jest.restoreAllMocks();
    });

    it.each([
        { top: 100, bottom: 132, anchorY: 132 },
        { top: 220, bottom: 252, anchorY: 220 },
    ])('places the focused history outside the scroll container at y=$anchorY', async ({ top, bottom, anchorY }) => {
        const user = userEvent.setup();
        const { container } = render(history);
        const wrapper = screen.getByRole('button').parentElement;
        if (!wrapper) throw new Error('Missing status trigger');
        jest.spyOn(wrapper, 'getBoundingClientRect').mockReturnValue({
            ...wrapper.getBoundingClientRect(),
            bottom,
            left: 80,
            top,
            width: 40,
        });
        await user.tab();
        const changed = t(TEXTS.DETAIL_HISTORY_CHANGED, { value: TEXTS.DETAIL_HISTORY_CURRENT });
        const tooltip = screen.getByRole('tooltip');
        expect(container).not.toContainElement(tooltip);
        expect(tooltip.parentElement).toHaveAttribute('x', '100');
        expect(tooltip.parentElement).toHaveAttribute('y', String(anchorY));
        expect(tooltip.textContent).toContain(changed);
        await user.tab();
        expect(screen.queryByRole('tooltip')).toBeNull();
    });

    it('shows history only while hovering the button', async () => {
        const user = userEvent.setup();
        render(history);
        const button = screen.getByRole('button');
        await user.hover(button);
        expect(screen.getByRole('tooltip')).toBeTruthy();
        await user.unhover(button);
        expect(screen.queryByRole('tooltip')).toBeNull();
    });

    it('keeps the button focusable without showing an empty tooltip', async () => {
        const user = userEvent.setup();
        render(<StatusHistoryPopover intervals={[]}>{trigger}</StatusHistoryPopover>);
        await user.tab();
        expect(document.activeElement).toBe(screen.getByRole('button'));
        expect(screen.queryByRole('tooltip')).toBeNull();
    });
});
