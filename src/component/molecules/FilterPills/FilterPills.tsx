import { memo } from 'react';

import { ButtonGroup, type IButtonOption, type IButtonSelection } from '~/component/atoms';

import { TEXTS } from '~/constants';

import { cx } from '~/Utils';

import styles from './FilterPills.module.css';

interface IFilterPillsProps extends IButtonSelection {
    options: readonly IButtonOption[];
}

function FilterPills({ className, ...selection }: IFilterPillsProps) {
    return (
        <ButtonGroup
            {...selection}
            ariaLabel={TEXTS.FILTER_ARIA}
            buttonClassName={cx('rounded-pill text-sm border-default bg-white text-secondary', styles.pill)}
            className={cx('flex-wrap gap-2', className)}
            role="group"
        />
    );
}

export default memo(FilterPills);
