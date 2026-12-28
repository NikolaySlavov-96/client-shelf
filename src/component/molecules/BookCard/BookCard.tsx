import { type FocusEvent, memo, type MouseEvent, type PointerEvent, useEffect, useRef, useState } from 'react';

import { BookCover, Button, Link, List } from '~/component/atoms';

import { getStatusIntervals, isSameStatus, ROUT_NAMES, statusLabelWithCount, t, TEXTS } from '~/constants';

import { cx, formatAuthors } from '~/Utils';

import { useStatuses, useStoreZ } from '~/hooks';
import type { IProduct, IState } from '~/Store/Slicers/ProductSlicer.interface';
import { EBookOrientation, type IListProps } from '~/Types/Components';
import LayoutIcon from '../LayoutIcon/_LayoutIcon';
import StatusHistoryPopover from '../StatusHistoryPopover/StatusHistoryPopover';

import styles from './BookCard.module.css';

interface IBookCardProps {
    book: IProduct;
    className?: string;
    isAuthenticated?: boolean;
    onStatusChange?: (productId: number, statusId: number) => void;
}

const TOUCH = 'touch';
const ESCAPE = 'Escape';

function BookCard({ book, className, isAuthenticated, onStatusChange }: IBookCardProps) {
    const { statuses } = useStatuses();
    const orientation = useStoreZ((state) => state.bookOrientations[book.productId]) ?? EBookOrientation.COVER;
    const setBookOrientation = useStoreZ((state) => state.setBookOrientation);
    const linkRef = useRef<HTMLAnchorElement>(null);
    const firstTap = useRef(false);
    const [isOpen, setIsOpen] = useState(false);
    const [alignRight, setAlignRight] = useState(false);

    useEffect(() => {
        if (!isOpen) return;

        const handleEscape = (event: KeyboardEvent) => {
            if (event.key !== ESCAPE) return;
            const link = linkRef.current;
            if (link?.parentElement?.contains(document.activeElement)) link.focus();
            setIsOpen(false);
        };

        document.addEventListener('keydown', handleEscape);
        return () => document.removeEventListener('keydown', handleEscape);
    }, [isOpen]);

    const { authors, authorsSeparator, fileId, fileSrc, fileUrl, pages, productId, productTitle, publishedYear } = book;
    const { statusHistory, statusId } = book;
    const isSpine = orientation === EBookOrientation.SPINE;
    const cardClass = cx(
        'relative flex-shrink-0',
        styles.card,
        isSpine && styles.spine,
        isOpen && styles.open,
        className,
    );

    const handlePreview = () => {
        const card = linkRef.current?.parentElement;
        const shelf = card?.parentElement;
        if (!card || !shelf || isOpen) return;
        setAlignRight(card.offsetLeft * 2 + card.offsetWidth > shelf.clientWidth);
        setIsOpen(true);
    };

    const handlePointerEnter = (event: PointerEvent<HTMLElement>) => {
        if (event.pointerType !== TOUCH) handlePreview();
    };

    const handlePointerLeave = (event: PointerEvent<HTMLElement>) => {
        if (event.pointerType !== TOUCH && !event.currentTarget.querySelector(':focus-visible')) setIsOpen(false);
    };

    const handlePointerDown = (event: PointerEvent<HTMLAnchorElement>) => {
        firstTap.current = event.pointerType === TOUCH && !isOpen;
    };

    const handleClick = (event: MouseEvent<HTMLAnchorElement>) => {
        if (!firstTap.current) return;
        firstTap.current = false;
        event.preventDefault();
        event.currentTarget.focus();
        handlePreview();
    };

    const handleBlur = (event: FocusEvent<HTMLElement>) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setIsOpen(false);
    };

    const handleOrientationChange = (next: EBookOrientation) => {
        if (next === orientation) return;
        setBookOrientation(productId, next);
        linkRef.current?.focus();
        setIsOpen(false);
    };

    const handleStatusClick = (event: MouseEvent<HTMLButtonElement>) => {
        const next = Number(event.currentTarget.value);
        if (!isSameStatus(statusId, next)) onStatusChange?.(productId, next);
    };

    const statusList: IListProps<IState> = {
        data: statuses,
        keyExtractor: (status) => String(status.id),
        renderItem: ({ item: status }) => {
            const isSelected = isSameStatus(statusId, status.id);
            const ariaLabel = t(TEXTS.CATALOG_STATUS, { status: status.stateName });

            return (
                <StatusHistoryPopover intervals={getStatusIntervals(statusHistory, status.id)}>
                    <Button
                        aria-pressed={isSelected}
                        ariaLabel={ariaLabel}
                        label={statusLabelWithCount(status, statusHistory, status.id)}
                        onClick={handleStatusClick}
                        size="sm"
                        value={status.id}
                        variant={isSelected ? 'primary' : 'outline'}
                    />
                </StatusHistoryPopover>
            );
        },
        style: 'flex-wrap gap-1',
    };

    return (
        <article
            aria-label={productTitle}
            className={cardClass}
            onBlur={handleBlur}
            onPointerEnter={handlePointerEnter}
            onPointerLeave={handlePointerLeave}
        >
            <Link
                aria-label={productTitle}
                className={cx('absolute overflow-hidden', styles.book, alignRight && styles.right)}
                onClick={handleClick}
                onFocus={handlePreview}
                onPointerDown={handlePointerDown}
                ref={linkRef}
                to={`${ROUT_NAMES.PRODUCT}/${productId}`}
            >
                <BookCover
                    fileSrc={fileSrc}
                    fileUrl={Number.isInteger(fileId) ? fileUrl : undefined}
                    productId={productId}
                    productTitle={productTitle}
                    variant={isOpen ? EBookOrientation.COVER : orientation}
                />
            </Link>
            {isOpen ? (
                <div
                    className={cx(
                        'absolute flex-col gap-2 bg-cream rounded-md shadow-window',
                        styles.details,
                        alignRight && styles.right,
                    )}
                >
                    <div>
                        <p className="text-serif text-lg font-bold line-tight">{productTitle}</p>
                        <p className="text-sm text-secondary">{formatAuthors(authors, authorsSeparator)}</p>
                    </div>
                    <div className="flex-wrap gap-2 text-sm text-secondary">
                        {typeof publishedYear === 'number' ? <span>{publishedYear}</span> : null}
                        {typeof pages === 'number' ? (
                            <span>
                                {TEXTS.DETAIL_PAGES} {pages}
                            </span>
                        ) : null}
                    </div>
                    <LayoutIcon onChange={handleOrientationChange} orientation={orientation} />
                    {isAuthenticated ? <List {...statusList} /> : null}
                </div>
            ) : null}
        </article>
    );
}

export default memo(BookCard);
