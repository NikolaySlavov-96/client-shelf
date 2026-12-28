import { type ChangeEvent, memo, type MouseEvent, useCallback, useEffect, useMemo, useRef, useState } from 'react';

import { Button } from '~/component/atoms';

import BookGrid from '~/component/organisms/BookGrid/BookGrid';

import { MODAL_NAMES, TEXTS } from '~/constants';

import { cx } from '~/Utils';

import { useStoreZ } from '~/hooks';
import type { IProduct } from '~/Store/Slicers/ProductSlicer.interface';

import styles from './SearchModal.module.css';

type TSearchScope = 'catalog' | 'shelf' | 'friend';
const SUGGESTION_LIMIT = 6;

export interface ISearchModalPayload {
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
        isAuthenticated,
        pageLimit,
    } = useStoreZ();

    const [query, setQuery] = useState('');
    const [debouncedQuery, setDebouncedQuery] = useState('');
    const [pickedStatus, setPickedStatus] = useState<Record<number, number>>({});
    const inputRef = useRef<HTMLInputElement>(null);

    const isOpen = isVisible && modalName === MODAL_NAMES.SEARCH;
    const requestedScope =
        typeof modalPayload === 'object' && modalPayload && 'scope' in modalPayload ? modalPayload.scope : undefined;
    const scope: TSearchScope = requestedScope === 'shelf' || requestedScope === 'friend' ? requestedScope : 'catalog';

    const source: IProduct[] = useMemo(() => {
        switch (scope) {
            case 'shelf':
                return productCollection.rows;
            case 'friend':
                return productByEmail.rows;
            case 'catalog':
            default:
                return productSearch.rows;
        }
    }, [scope, productSearch.rows, productCollection.rows, productByEmail.rows]);

    useEffect(() => {
        if (isOpen) {
            setQuery('');
            setPickedStatus({});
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
        (productId: number, statusId: number) => {
            setPickedStatus((prev) => ({ ...prev, [productId]: statusId }));
            addingProductState(String(productId), String(statusId));
        },
        [addingProductState],
    );

    if (!isOpen) return null;

    const trimmed = query.trim().toLowerCase();
    const filtered = !trimmed
        ? source.slice(0, SUGGESTION_LIMIT)
        : scope === 'catalog'
          ? source
          : source.filter(
                (book) =>
                    book.productTitle.toLowerCase().includes(trimmed) ||
                    book.authors.some((author) => author.name.toLowerCase().includes(trimmed)),
            );

    const sectionLabel = trimmed ? TEXTS.SEARCH_RESULTS_LABEL : TEXTS.SEARCH_SUGGESTED_LABEL;
    const results = filtered.map((book) => {
        const statusId = pickedStatus[book.productId];
        return statusId === undefined ? book : { ...book, statusId };
    });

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
