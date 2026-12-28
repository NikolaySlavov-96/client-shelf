import { memo } from 'react';

import { List } from '~/component/atoms';

import { BookCard } from '~/component/molecules';

import { TEXTS } from '~/constants';

import { cx } from '~/Utils';

import type { IProduct } from '~/Store/Slicers/ProductSlicer.interface';
import type { IListProps } from '~/Types/Components';

import styles from './BookGrid.module.css';

interface IBookGridProps {
    books: IProduct[];
    className?: string;
    isAuthenticated?: boolean;
    onNavigate?: () => void;
    onStatusChange?: (productId: number, statusId: number) => void;
    renderItem?: IListProps<IProduct>['renderItem'];
}

function BookGrid({ books, className, isAuthenticated, onNavigate, onStatusChange, renderItem }: IBookGridProps) {
    if (!books.length) {
        return <p className={cx('text-center text-secondary text-sm', styles.empty)}>{TEXTS.CATALOG_EMPTY}</p>;
    }

    const renderBook: IListProps<IProduct>['renderItem'] = ({ item: book }) => (
        <BookCard
            book={book}
            isAuthenticated={isAuthenticated}
            onNavigate={onNavigate}
            onStatusChange={onStatusChange}
        />
    );
    const listProps: IListProps<IProduct> = {
        data: books,
        keyExtractor: (book) => String(book.productId),
        renderItem: renderItem ?? renderBook,
        style: cx('relative flex-wrap rounded-md', styles.shelves, className),
    };

    return <List {...listProps} />;
}

export default memo(BookGrid);
