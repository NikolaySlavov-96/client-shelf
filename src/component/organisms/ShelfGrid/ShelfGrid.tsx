import { memo, useMemo } from 'react';

import ShelfCard from '~/component/molecules/ShelfCard/ShelfCard';

import { TEXTS } from '~/constants';

import { cx } from '~/Utils';

import type { IProduct, IProductEmailType, IProductWithState } from '~/Store/Slicers/ProductSlicer.interface';
import type { IListProps } from '~/Types/Components';
import BookGrid from '../BookGrid/BookGrid';

import styles from './ShelfGrid.module.css';

type TShelfBook = IProductWithState | IProductEmailType;

interface IShelfGridProps {
    books: TShelfBook[];
    className?: string;
    onRemove?: (productId: number) => void;
    onStatusChange?: (productId: number, statusId: number) => void;
}

function ShelfGrid({ books, className, onRemove, onStatusChange }: IShelfGridProps) {
    const shelfBooks = useMemo(
        () =>
            books.map((book) => ({
                ...book,
                statusId: 'productStateId' in book ? book.productStateId : book.stateId,
            })),
        [books],
    );

    if (!books.length) {
        return <p className={cx('text-center text-muted text-sm', styles.empty)}>{TEXTS.PROFILE_EMPTY_SHELF}</p>;
    }

    const renderBook: IListProps<IProduct>['renderItem'] = ({ item }) => (
        <ShelfCard book={item} onRemove={onRemove} onStatusChange={onStatusChange} />
    );

    return <BookGrid books={shelfBooks} className={className} renderItem={renderBook} />;
}

export default memo(ShelfGrid);
