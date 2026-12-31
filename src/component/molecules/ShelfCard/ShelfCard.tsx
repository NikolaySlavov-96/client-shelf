import { memo, useCallback } from 'react';

import { Badge, Button } from '~/component/atoms';

import { TEXTS } from '~/constants';

import type { IProduct } from '~/Store/Slicers/ProductSlicer.interface';
import { Toast, ToastWithButton } from '~/Toasts';
import { ESwalIcon } from '~/Types/Swal';
import BookCard from '../BookCard/BookCard';

import styles from './ShelfCard.module.css';

interface IShelfCardProps {
    book: IProduct;
    className?: string;
    onRemove?: (productId: number) => Promise<boolean>;
    onStatusChange?: (productId: number, statusId: number) => void;
}

function ShelfCard({ book, className, onRemove, onStatusChange }: IShelfCardProps) {
    const { productId, productTitle, statusId } = book;

    const handleRemove = useCallback(async () => {
        if (!onRemove) return;
        const result = await ToastWithButton({
            title: TEXTS.PROFILE_REMOVE_CONFIRM_TITLE,
            subContent: TEXTS.PROFILE_REMOVE_CONFIRM_TEXT,
            typeIcon: ESwalIcon.WARNING,
            isConfirmButton: true,
            isCancelButton: true,
            confirmButtonTitle: TEXTS.PROFILE_REMOVE_CONFIRM_BTN,
            cancelButtonTitle: TEXTS.PROFILE_REMOVE_CANCEL_BTN,
            isOutsidePress: false,
        });
        if (result.isConfirmed && (await onRemove(productId))) {
            Toast({ title: TEXTS.TOAST_REMOVE_SUCCESS, typeIcon: ESwalIcon.SUCCESS });
        }
    }, [onRemove, productId]);

    return (
        <BookCard
            book={book}
            className={className}
            isAuthenticated={Boolean(onStatusChange)}
            onStatusChange={onStatusChange}
        >
            <div className="flex-between flex-wrap gap-1">
                {typeof statusId === 'number' ? <Badge statusId={statusId} /> : null}
                {onRemove ? (
                    <Button className={styles.remove} onClick={handleRemove} size="sm" variant="ghost">
                        {TEXTS.PROFILE_REMOVE}
                        <span className="sr-only">{productTitle}</span>
                    </Button>
                ) : null}
            </div>
        </BookCard>
    );
}

export default memo(ShelfCard);
