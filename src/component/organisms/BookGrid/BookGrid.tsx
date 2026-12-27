import { memo } from 'react';

import { BookCard } from '~/component/molecules';

import { TEXTS } from '~/constants';

import { cx } from '~/Utils';

import type { IProduct } from '~/Store/Slicers/ProductSlicer.interface';

import styles from './BookGrid.module.css';

interface IBookGridProps {
    books: IProduct[];
    className?: string;
    isAuthenticated?: boolean;
    onStatusChange?: (productId: number, statusId: number) => void;
}

function BookGrid({ books, className, isAuthenticated, onStatusChange }: IBookGridProps) {
    if (!books.length) return <p className={styles.empty}>{TEXTS.CATALOG_EMPTY}</p>;

    const volumes = books.map((book) => (
        <BookCard book={book} isAuthenticated={isAuthenticated} key={book.productId} onStatusChange={onStatusChange} />
    ));

    return <div className={cx('relative flex-wrap', styles.shelves, className)}>{volumes}</div>;
}

export default memo(BookGrid);
