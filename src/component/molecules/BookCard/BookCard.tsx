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

import { BookCover, Link } from '~/component/atoms';

import { ROUT_NAMES } from '~/constants';

import { cx, getBookCover } from '~/Utils';

import type { IProduct } from '~/Store/Slicers/ProductSlicer.interface';
import BookStatusActions from '../BookStatusActions/BookStatusActions';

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

    const { productId, productTitle, statusHistory, statusId } = book;
    const { cover, isSpine } = getBookCover(book, isOpen);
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

    const handleStatusChange = (next: number) => onStatusChange?.(productId, next);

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
                <BookCover {...cover} />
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
                    {isAuthenticated ? (
                        <BookStatusActions
                            className="flex-wrap gap-1"
                            onStatusChange={handleStatusChange}
                            size="sm"
                            statusHistory={statusHistory}
                            statusId={statusId}
                        />
                    ) : null}
                </div>
            ) : null}
        </article>
    );
}

export default memo(BookCard);
