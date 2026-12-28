import {
    type FocusEvent,
    memo,
    type MouseEvent,
    type PointerEvent,
    type ReactNode,
    useEffect,
    useRef,
    useState,
} from 'react';

import { BookCover, Button, Link, List } from '~/component/atoms';

import { getStatusIntervals, isSameStatus, ROUT_NAMES, statusLabelWithCount, t, TEXTS } from '~/constants';

import { cx, formatAuthors } from '~/Utils';

import { useStatuses } from '~/hooks';
import type { IProduct, IState } from '~/Store/Slicers/ProductSlicer.interface';
import { EBookOrientation, type IListProps } from '~/Types/Components';
import StatusHistoryPopover from '../StatusHistoryPopover/StatusHistoryPopover';

import styles from './BookCard.module.css';

interface IBookCardProps {
    book: IProduct;
    children?: ReactNode;
    className?: string;
    isAuthenticated?: boolean;
    onNavigate?: () => void;
    onStatusChange?: (productId: number, statusId: number) => void;
}

const TOUCH = 'touch';
const ESCAPE = 'Escape';

function BookCard({ book, children, className, isAuthenticated, onNavigate, onStatusChange }: IBookCardProps) {
    const { statuses } = useStatuses();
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

    const { authors, authorsSeparator, fileId, fileSrc, fileUrl, orientation, productId, productTitle } = book;
    const { statusHistory, statusId } = book;
    const isSpine = orientation === EBookOrientation.SPINE;
    const hasActions = Boolean(children || isAuthenticated);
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
        if (!firstTap.current) {
            onNavigate?.();
            return;
        }
        firstTap.current = false;
        event.preventDefault();
        event.currentTarget.focus();
        handlePreview();
    };

    const handleBlur = (event: FocusEvent<HTMLElement>) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setIsOpen(false);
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
                    authorText={formatAuthors(authors, authorsSeparator)}
                    fileSrc={fileSrc}
                    fileUrl={Number.isInteger(fileId) ? fileUrl : undefined}
                    productId={productId}
                    productTitle={productTitle}
                    variant={isOpen ? EBookOrientation.COVER : orientation}
                />
            </Link>
            {isOpen && hasActions ? (
                <div
                    className={cx(
                        'absolute flex-col gap-2 bg-cream rounded-md shadow-window',
                        styles.details,
                        alignRight && styles.right,
                    )}
                >
                    {children}
                    {isAuthenticated ? <List {...statusList} /> : null}
                </div>
            ) : null}
        </article>
    );
}

export default memo(BookCard);
