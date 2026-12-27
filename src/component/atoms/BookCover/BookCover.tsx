import { memo, type ReactNode } from 'react';

import { getCoverGradient } from '~/constants';

import { cx } from '~/Utils';

import { EBookOrientation } from '~/Types/Components';

import styles from './BookCover.module.css';

type TBookCoverVariant = EBookOrientation | 'shelf' | 'detail';

const COVER_HEIGHT = 200;
const COVER_WIDTH = 136;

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
    const isDetail = variant === 'detail';
    const isSpine = variant === EBookOrientation.SPINE;
    const isCover = variant === EBookOrientation.COVER;
    const hasImage = Boolean(fileUrl) && !isSpine;

    return (
        <div className={cx(styles.cover, styles[`cover--${variant}`], className)} style={{ background: gradient }}>
            {hasImage ? (
                <img
                    alt={fileSrc ?? productTitle}
                    className={styles.img}
                    height={isCover ? COVER_HEIGHT : undefined}
                    loading={isCover ? 'lazy' : undefined}
                    src={fileUrl}
                    width={isCover ? COVER_WIDTH : undefined}
                />
            ) : null}

            {isSpine ? (
                <span className={cx('text-serif text-md text-white text-truncate', styles.spine)}>{productTitle}</span>
            ) : isDetail || isCover ? (
                !fileUrl ? (
                    <span className={styles.placeholder}>{productTitle}</span>
                ) : null
            ) : (
                <div className={styles.overlay}>
                    <span className={styles.title}>{productTitle}</span>
                </div>
            )}

            {children ? <div className={styles.badge}>{children}</div> : null}
        </div>
    );
}

export default memo(BookCover);
