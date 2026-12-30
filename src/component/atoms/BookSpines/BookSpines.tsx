import { memo } from 'react';

import type { BOOK_SPINES } from '~/constants';

import { cx } from '~/Utils';

import type { IListProps } from '~/Types/Components';
import List from '../List/_List';

import styles from './BookSpines.module.css';

interface IBookSpinesProps {
    spines: typeof BOOK_SPINES;
    className?: string;
}

function BookSpines({ className, spines }: IBookSpinesProps) {
    const listProps: IListProps<(typeof spines)[number]> = {
        'aria-hidden': true,
        data: spines,
        keyExtractor: (spine) => spine.color,
        renderItem: ({ item }) => (
            <svg className={styles.spines__book} height={item.height}>
                <rect fill={item.color} height="100%" width="100%" />
            </svg>
        ),
        style: cx('flex gap-6', styles.spines, className),
    };

    return <List {...listProps} />;
}

export default memo(BookSpines);
