import { type ChangeEvent, memo, type MouseEvent, useCallback, useEffect, useMemo, useRef, useState } from 'react';

import { Button } from '~/component/atoms';

import BookGrid from '~/component/organisms/BookGrid/BookGrid';

import { ALL_STATUS_ID, MODAL_NAMES, TEXTS } from '~/constants';

import { cx, toShelfBook } from '~/Utils';

import { useStoreZ } from '~/hooks';
import type { IProduct } from '~/Store/Slicers/ProductSlicer.interface';

import styles from './SearchModal.module.css';

type TSearchScope = 'catalog' | 'shelf' | 'friend';
const SUGGESTION_LIMIT = 6;

export interface ISearchModalPayload {
    activeStatusId: number;
    scope?: TSearchScope;
}

function SearchModal() {
    const {
        modalName,
        isVisible,
        modalPayload,
        closeModal,
        productSearch,
        productCollection,
        productByEmail,
        fetchProductSearch,
        addingProductState,
        updateShelfStatus,
        isAuthenticated,
        pageLimit,
    } = useStoreZ();

    const [query, setQuery] = useState('');
    const [debouncedQuery, setDebouncedQuery] = useState('');
    const [friendPicks, setFriendPicks] = useState<Record<number, number>>({});
    const inputRef = useRef<HTMLInputElement>(null);

    const isOpen = isVisible && modalName === MODAL_NAMES.SEARCH;
    const payload = modalPayload && typeof modalPayload === 'object' ? modalPayload : null;
    const requestedScope = payload && 'scope' in payload ? payload.scope : undefined;
    const statusFilter = payload && 'activeStatusId' in payload ? payload.activeStatusId : undefined;
    const activeStatusId = typeof statusFilter === 'number' ? statusFilter : ALL_STATUS_ID;
    const scope: TSearchScope = requestedScope === 'shelf' || requestedScope === 'friend' ? requestedScope : 'catalog';

    const source: IProduct[] = useMemo(() => {
        switch (scope) {
            case 'shelf':
                return productCollection.rows.map(toShelfBook);
            case 'friend':
                return productByEmail.rows.map((book) => ({
                    ...book,
                    statusId: friendPicks[book.productId] ?? book.statusId,
                }));
            case 'catalog':
            default:
                return productSearch.rows;
        }
    }, [scope, productSearch.rows, productCollection.rows, productByEmail.rows, friendPicks]);

    useEffect(() => {
        if (isOpen) {
            setQuery('');
            setFriendPicks({});
            setTimeout(() => inputRef.current?.focus(), 50);
        }
    }, [isOpen]);

    useEffect(() => {
        if (!isOpen) return;
        const handleKey = (e: KeyboardEvent) => {
            if (e.key === 'Escape') closeModal();
        };
        document.addEventListener('keydown', handleKey);
        return () => document.removeEventListener('keydown', handleKey);
    }, [isOpen, closeModal]);

    useEffect(() => {
        if (!isOpen) return;
        const previousOverflow = document.body.style.overflow;
        document.body.style.overflow = 'hidden';
        return () => {
            document.body.style.overflow = previousOverflow;
        };
    }, [isOpen]);

    useEffect(() => {
        const timer = setTimeout(() => setDebouncedQuery(query.trim()), 300);
        return () => clearTimeout(timer);
    }, [query]);

    useEffect(() => {
        if (!isOpen || scope !== 'catalog') return;
        fetchProductSearch({ page: 1, limit: pageLimit, searchContent: debouncedQuery, append: false });
    }, [isOpen, debouncedQuery, scope, fetchProductSearch, pageLimit]);

    const handleDialogClick = (event: MouseEvent<HTMLDivElement>) => event.stopPropagation();
    const handleQueryChange = (event: ChangeEvent<HTMLInputElement>) => setQuery(event.target.value);

    const handleAddStatus = useCallback(
        async (productId: number, statusId: number) => {
            if (scope === 'shelf') {
                await updateShelfStatus(productId, statusId, activeStatusId);
                return;
            }

            const saved = await addingProductState(String(productId), String(statusId), activeStatusId);
            if (saved && scope === 'friend') setFriendPicks((prev) => ({ ...prev, [productId]: statusId }));
        },
        [activeStatusId, addingProductState, scope, updateShelfStatus],
    );

    if (!isOpen) return null;

    const trimmed = query.trim().toLowerCase();
    const results = !trimmed
        ? source.slice(0, SUGGESTION_LIMIT)
        : scope === 'catalog'
          ? source
          : source.filter(
                (book) =>
                    book.productTitle.toLowerCase().includes(trimmed) ||
                    book.authors.some((author) => author.name.toLowerCase().includes(trimmed)),
            );

    const sectionLabel = trimmed ? TEXTS.SEARCH_RESULTS_LABEL : TEXTS.SEARCH_SUGGESTED_LABEL;

    return (
        <div
            className={`flex-col ${styles.overlay}`}
            role="dialog"
            aria-modal="true"
            aria-label={TEXTS.COMMON_SEARCH_LABEL}
            onClick={closeModal}
        >
            <div className={styles.box} onClick={handleDialogClick}>
                <div className={`flex-align ${styles.searchRow}`}>
                    <span className={styles.searchIcon} aria-hidden="true">
                        ⌕
                    </span>
                    <input
                        ref={inputRef}
                        className={styles.input}
                        type="text"
                        placeholder={TEXTS.SEARCH_PLACEHOLDER}
                        value={query}
                        onChange={handleQueryChange}
                        aria-label={TEXTS.SEARCH_PLACEHOLDER}
                    />
                    <Button
                        className={styles.closeBtn}
                        label={TEXTS.SEARCH_CLOSE}
                        onClick={closeModal}
                        size="sm"
                        variant="ghost"
                    />
                </div>

                <div className={styles.results}>
                    {results.length > 0 ? (
                        <>
                            <div className={styles.sectionLabel}>{sectionLabel}</div>
                            <BookGrid
                                books={results}
                                isAuthenticated={isAuthenticated}
                                onNavigate={closeModal}
                                onStatusChange={handleAddStatus}
                            />
                        </>
                    ) : (
                        <p className={cx('text-center text-muted text-sm', styles.empty)}>{TEXTS.SEARCH_EMPTY}</p>
                    )}
                </div>
            </div>
        </div>
    );
}

export default memo(SearchModal);
