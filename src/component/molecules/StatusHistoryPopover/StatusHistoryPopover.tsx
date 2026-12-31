import { memo, type ReactNode, type SyntheticEvent, useState } from 'react';
import { createPortal } from 'react-dom';

import { List } from '~/component/atoms';

import { type IStatusInterval, t, TEXTS } from '~/constants';

import { cx, formatDateTime } from '~/Utils';

import type { IListProps } from '~/Types/Components';

import styles from './StatusHistoryPopover.module.css';

interface IStatusHistoryPopoverProps {
    children: ReactNode;
    intervals: IStatusInterval[];
    className?: string;
}

interface IPopoverPosition {
    placement: 'top' | 'bottom';
    x: number;
    y: number;
}

const FLIP_BELOW_THRESHOLD = 220;

function StatusHistoryPopover({ children, className, intervals }: IStatusHistoryPopoverProps) {
    const [position, setPosition] = useState<IPopoverPosition | null>(null);

    const handleOpen = (event: SyntheticEvent<HTMLDivElement>) => {
        const { bottom, left, top, width } = event.currentTarget.getBoundingClientRect();
        const isBelow = top < FLIP_BELOW_THRESHOLD;
        setPosition({
            placement: isBelow ? 'bottom' : 'top',
            x: left + width / 2,
            y: isBelow ? bottom : top,
        });
    };

    const handleClose = () => setPosition(null);

    if (intervals.length === 0) {
        return children;
    }

    const history: IListProps<IStatusInterval> = {
        data: intervals,
        keyExtractor: (interval) => interval.setAt,
        renderItem: ({ item }) => {
            const changedAt = item.changedAt ? formatDateTime(item.changedAt) : TEXTS.DETAIL_HISTORY_CURRENT;
            const setLabel = t(TEXTS.DETAIL_HISTORY_SET, { value: formatDateTime(item.setAt) });
            const changedLabel = t(TEXTS.DETAIL_HISTORY_CHANGED, { value: changedAt });

            return (
                <div className="flex-col">
                    <span>{setLabel}</span>
                    <span className={styles.popover__changed}>{changedLabel}</span>
                </div>
            );
        },
        style: cx('flex-col', styles.popover__history),
    };

    const tooltip = position ? (
        <svg className={styles.overlay} height="100%" role="presentation" width="100%">
            <foreignObject className={styles.overlay__anchor} height="100%" width="100%" x={position.x} y={position.y}>
                <div
                    className={cx(
                        'flex-col bg-ink text-white rounded-md shadow-card text-xs',
                        styles.popover,
                        styles[`popover--${position.placement}`],
                    )}
                    role="tooltip"
                >
                    <span className="font-bold">{TEXTS.DETAIL_HISTORY_TITLE}</span>
                    <List {...history} />
                </div>
            </foreignObject>
        </svg>
    ) : null;

    return (
        <div
            className={cx('inline-flex', className)}
            onBlur={handleClose}
            onFocus={handleOpen}
            onPointerEnter={handleOpen}
            onPointerLeave={handleClose}
        >
            {children}
            {tooltip ? createPortal(tooltip, document.body) : null}
        </div>
    );
}

export default memo(StatusHistoryPopover);
