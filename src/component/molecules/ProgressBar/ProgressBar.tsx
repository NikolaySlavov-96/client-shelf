import { memo } from 'react';

import { t, TEXTS } from '~/constants';

import { getProgressContrast } from '~/Helpers';
import { cx } from '~/Utils';

import styles from './ProgressBar.module.css';

interface IProgressBarProps {
    current: number;
    goal: number;
    className?: string;
    label?: string;
}

const MAX_PERCENT = 100;
const TEXT_CLASS = 'relative text-sm flex-shrink-0';

function ProgressBar({ label = TEXTS.PROFILE_GOAL_LABEL, current, goal, className }: IProgressBarProps) {
    const pct = goal > 0 ? Math.min(MAX_PERCENT, Math.round((current / goal) * MAX_PERCENT)) : 0;
    const contrast = getProgressContrast(pct);
    const labelClass = cx(TEXT_CLASS, styles.label, contrast.label ? 'text-white' : 'text-secondary');
    const valueClass = cx(TEXT_CLASS, styles.pct, contrast.value ? 'text-white' : 'text-muted');
    const barClass = cx('flex-align relative overflow-hidden bg-cream-2 rounded-md gap-5', styles.container, className);
    const progressLabel = t(TEXTS.profileGoalProgressLabel, { current, goal, label });
    const progressValue = t(TEXTS.profileGoalProgressValue, { current, goal });

    return (
        <div
            aria-label={progressLabel}
            aria-valuemax={goal}
            aria-valuemin={0}
            aria-valuenow={current}
            className={barClass}
            role="progressbar"
        >
            <svg aria-hidden="true" className="absolute-fill" height="100%" width="100%">
                <rect className={styles.fill} height="100%" width={`${pct}%`} />
            </svg>
            <span className={labelClass}>{label}</span>
            <span className={valueClass}>{progressValue}</span>
        </div>
    );
}

export default memo(ProgressBar);
