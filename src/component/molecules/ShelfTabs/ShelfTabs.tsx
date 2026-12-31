import { memo } from 'react';

import { ButtonGroup, type IButtonOption, type IButtonSelection } from '~/component/atoms';

import { TEXTS } from '~/constants';

import { cx } from '~/Utils';

import styles from './ShelfTabs.module.css';

interface IShelfTab extends IButtonOption {
    count: number;
}

interface IShelfTabsProps extends IButtonSelection {
    tabs: readonly IShelfTab[];
}

function ShelfTabs({ className, tabs, ...selection }: IShelfTabsProps) {
    return (
        <ButtonGroup
            {...selection}
            ariaLabel={TEXTS.SHELF_ARIA_TABS}
            buttonClassName={cx('text-md flex-shrink-0', styles.tab)}
            className={cx('flex gap-1 border-bottom overflow-x-auto', className)}
            countClassName={cx('rounded-md text-xs', styles.tab__count)}
            options={tabs}
            role="tablist"
        />
    );
}

export default memo(ShelfTabs);
