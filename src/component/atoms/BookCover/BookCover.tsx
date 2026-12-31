import { memo, useLayoutEffect, useRef } from 'react';

import { getCoverGradient } from '~/constants';

import { cx } from '~/Utils';

import { EBookOrientation } from '~/Types/Components';

import styles from './BookCover.module.css';

interface IBookCoverProps {
    productTitle: string;
    authorText?: string;
    className?: string;
    fileSrc?: string;
    fileUrl?: string;
    productId?: number;
    variant?: EBookOrientation | null;
}

const authorSizes = ['compact', 'small', 'smallest'];

function BookCover({ authorText, className, fileSrc, fileUrl, productId, productTitle, variant }: IBookCoverProps) {
    const authorRef = useRef<HTMLSpanElement>(null);
    const isSpine = variant === EBookOrientation.SPINE;

    useLayoutEffect(() => {
        const author = authorRef.current;
        if (!isSpine || !author) return;

        const handleResize = () => {
            delete author.dataset.size;
            for (const size of authorSizes) {
                if (author.scrollHeight <= author.clientHeight) break;
                author.dataset.size = size;
            }
        };

        handleResize();
        if (typeof ResizeObserver === 'undefined' || !author.parentElement) return;
        const observer = new ResizeObserver(handleResize);
        observer.observe(author.parentElement);
        return () => observer.disconnect();
    }, [authorText, isSpine]);

    const gradient = getCoverGradient(productId ?? 0);
    const hasImage = Boolean(fileUrl) && !isSpine;
    const coverClass = cx(
        'relative flex-col flex-center overflow-hidden text-center text-white',
        styles.cover,
        styles[`cover--${variant ?? EBookOrientation.COVER}`],
        styles[`cover--${gradient}`],
        className,
    );
    const authorClass = cx('text-clamp-2', isSpine ? 'text-xs' : 'text-sm');

    return (
        <div className={coverClass}>
            {hasImage ? (
                <img alt={fileSrc ?? productTitle} className={styles.img} loading="lazy" src={fileUrl} />
            ) : null}
            {isSpine ? (
                <span className={cx('text-serif text-md text-truncate', styles.spine)}>{productTitle}</span>
            ) : !hasImage ? (
                <span className={cx('text-serif text-lg', styles.placeholder)}>{productTitle}</span>
            ) : null}
            <div className={cx('absolute line-tight', styles.caption)}>
                {hasImage ? <span className="text-serif text-md text-clamp-2">{productTitle}</span> : null}
                {authorText ? (
                    <span className={authorClass} ref={authorRef}>
                        {authorText}
                    </span>
                ) : null}
            </div>
        </div>
    );
}

export default memo(BookCover);
