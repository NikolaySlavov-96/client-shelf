import { memo, type MouseEvent } from 'react';

import { Button, List } from '~/component/atoms';

import { getStatusIntervals, isSameStatus, statusLabelWithCount, t, TEXTS } from '~/constants';

import { useStatuses } from '~/hooks';
import type { IProduct, IState } from '~/Store/Slicers/ProductSlicer.interface';
import type { IListProps } from '~/Types/Components';
import StatusHistoryPopover from '../StatusHistoryPopover/StatusHistoryPopover';

interface IBookStatusActionsProps extends Pick<IProduct, 'statusHistory' | 'statusId'> {
    size: 'sm' | 'md';
    className?: string;
    onStatusChange?: (statusId: number) => void;
}

function BookStatusActions({ className, onStatusChange, size, statusHistory, statusId }: IBookStatusActionsProps) {
    const { statuses } = useStatuses();

    const handleClick = (event: MouseEvent<HTMLButtonElement>) => {
        const next = Number(event.currentTarget.value);
        if (!isSameStatus(statusId, next)) onStatusChange?.(next);
    };

    const statusList: IListProps<IState> = {
        data: statuses,
        keyExtractor: (status) => String(status.id),
        renderItem: ({ item: status }) => {
            const isSelected = isSameStatus(statusId, status.id);
            const ariaLabel = t(TEXTS.CATALOG_STATUS, { status: status.stateName });

            return (
                <StatusHistoryPopover intervals={getStatusIntervals(statusHistory, status.id)}>
                    <Button
                        aria-pressed={isSelected}
                        ariaLabel={ariaLabel}
                        label={statusLabelWithCount(status, statusHistory, status.id)}
                        onClick={handleClick}
                        size={size}
                        value={status.id}
                        variant={isSelected ? 'primary' : 'outline'}
                    />
                </StatusHistoryPopover>
            );
        },
        style: className,
    };

    return <List {...statusList} />;
}

export default memo(BookStatusActions);
