import { render, screen } from '@testing-library/react';

import { t, TEXTS } from '~/constants';

import ProgressBar from './ProgressBar';

const GOAL_LABEL = t(TEXTS.PROFILE_GOAL_LABEL, { year: 2026 });

describe('ProgressBar', () => {
    it.each([
        { current: 1, goal: 3, width: '33%' },
        { current: 5, goal: 3, width: '100%' },
        { current: 1, goal: 0, width: '0%' },
    ])('draws $width while keeping the actual progress of $current out of $goal', ({ current, goal, width }) => {
        render(<ProgressBar current={current} goal={goal} label={GOAL_LABEL} />);
        const name = t(TEXTS.profileGoalProgressLabel, { current, goal, label: GOAL_LABEL });
        const bar = screen.getByRole('progressbar', { name });
        expect(bar.querySelector('rect')?.getAttribute('width')).toBe(width);
        expect(bar.getAttribute('aria-valuenow')).toBe(String(current));
        expect(bar.getAttribute('aria-valuemax')).toBe(String(goal));
    });
});
