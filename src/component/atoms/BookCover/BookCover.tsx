import { memo, type ReactNode } from 'react';

import { getCoverGradient } from '~/constants';

import { cx } from '~/Utils';

import { EBookOrientation } from '~/Types/Components';

import styles from './BookCover.module.css';

type TBookCoverVariant = EBookOrientation | 'shelf' | 'detail';

interface IBookCoverProps {
    productId: number;
    productTitle: string;
    fileUrl?: string;
    fileSrc?: string;
    variant?: TBookCoverVariant;
    children?: ReactNode;
    className?: string;
}

function BookCover({
    productId,
    productTitle,
    fileUrl,
    fileSrc,
    variant = EBookOrientation.COVER,
    children,
    className,
}: IBookCoverProps) {
    const gradient = getCoverGradient(productId);
    const isShelf = variant === 'shelf';
    const isSpine = variant === EBookOrientation.SPINE;
    const isCover = variant === EBookOrientation.COVER;
    const hasImage = Boolean(fileUrl) && !isSpine;
    const coverClass = cx(
        'relative overflow-hidden',
        isShelf ? 'flex' : 'flex-center',
        styles.cover,
        styles[`cover--${variant}`],
        styles[`cover--${gradient}`],
        className,
    );

    return (
        <div className={coverClass}>
            {hasImage ? (
                <img
                    alt={fileSrc ?? productTitle}
                    className={styles.img}
                    loading={isCover ? 'lazy' : undefined}
                    src={fileUrl}
                />
            ) : null}

            {isSpine ? (
                <span className={cx('text-serif text-md text-white text-truncate', styles.spine)}>{productTitle}</span>
            ) : isShelf ? (
                <div className={styles.overlay}>
                    <span className={styles.title}>{productTitle}</span>
                </div>
            ) : !fileUrl ? (
                <span className={styles.placeholder}>{productTitle}</span>
            ) : null}

            {children ? <div className={styles.badge}>{children}</div> : null}
        </div>
    );
}

export default memo(BookCover);
