import { type ChangeEvent, memo, useCallback, useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';

import { Badge, BookCover, Button, List, StarRating } from '~/component/atoms';

import { BookStatusActions } from '~/component/molecules';

import { ROUT_NAMES, TEXTS } from '~/constants';
import { createEnterHandler } from '~/constants/_form';

import { cx, getBookCover } from '~/Utils';

import { useStoreZ } from '~/hooks';
import type { IListProps } from '~/Types/Components';

import { getProductDetailStats } from './_DetailsForProduct.config';
import styles from './_DetailsForProduct.module.css';

const DetailsForProduct = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [shareEmail, setShareEmail] = useState('');
    const [isPreviewOpen, setIsPreviewOpen] = useState(false);

    const {
        isAuthenticated,
        fetchProductById,
        productById,
        isLoadingProduct,
        fetchProductState,
        addingProductState,
        productState,
        productRating,
        fetchProductRating,
        rateProduct,
        email,
    } = useStoreZ();

    const currentStatusId = productState?.stateId ?? 0;
    const { cover, isSpine } = getBookCover(productById, isPreviewOpen);
    const coverClass = cx('rounded-lg border-default', styles.cover, isSpine && !isPreviewOpen && styles.spine);
    const handlePreview = () => setIsPreviewOpen(true);
    const handleClosePreview = () => setIsPreviewOpen(false);

    const handleBack = useCallback(() => navigate(-1), [navigate]);

    const handleStatusChange = useCallback(
        (statusId: number) => {
            if (id) addingProductState(id, String(statusId));
        },
        [id, addingProductState],
    );

    const handleRate = useCallback(
        (rating: number) => {
            if (id) rateProduct(id, rating);
        },
        [id, rateProduct],
    );

    const handleShareSubmit = useCallback(() => {
        const trimmed = shareEmail.trim();
        if (!trimmed) return;
        navigate(`${ROUT_NAMES.REVIEW_PRODUCTS_BY_EMAIL.replace(':email', '')}${encodeURIComponent(trimmed)}`);
    }, [shareEmail, navigate]);

    const handleShareChange = (event: ChangeEvent<HTMLInputElement>) => setShareEmail(event.currentTarget.value);
    const handleShareKeyDown = createEnterHandler(handleShareSubmit);

    const hasId = id && id !== '0';
    useEffect(() => {
        if (hasId) {
            fetchProductById(id);
            fetchProductRating(id);
        }
    }, [id, hasId, fetchProductById, fetchProductRating]);

    useEffect(() => {
        if (email && hasId) {
            fetchProductState(id);
        }
    }, [id, hasId, email, fetchProductState]);

    const stats = getProductDetailStats({
        pages: productById?.pages,
        publishedYear: productById?.publishedYear,
        rating: productRating,
    });
    const statsList: IListProps<(typeof stats)[number]> = {
        data: stats,
        keyExtractor: (stat) => stat.id,
        renderItem: ({ item: stat }) => (
            <div className={cx('flex-col', styles.stat)}>
                <span className={styles.stat__value}>{stat.value}</span>
                <span className={styles.stat__label}>{stat.label}</span>
            </div>
        ),
        style: styles.stats,
    };

    return (
        <div className={styles.wrap}>
            <Button className={styles.back} label={TEXTS.DETAIL_BACK} onClick={handleBack} variant="unstyled" />

            {isLoadingProduct ? (
                <div className={styles.loading}>{TEXTS.COMMON_LOADING}</div>
            ) : (
                <div className={styles.grid}>
                    <div
                        className={cx('relative flex-center', styles.preview)}
                        onBlur={handleClosePreview}
                        onFocus={handlePreview}
                        onPointerEnter={handlePreview}
                        onPointerLeave={handleClosePreview}
                        tabIndex={isSpine ? 0 : undefined}
                    >
                        <BookCover {...cover} className={coverClass} />
                        {currentStatusId ? (
                            <Badge
                                badgeStyle="solid"
                                className={cx('absolute', styles.badge)}
                                statusId={currentStatusId}
                            />
                        ) : null}
                    </div>

                    <div className={styles.info}>
                        <p className={styles.info__genre}>
                            {productById?.productType || TEXTS.COMMON_PLACEHOLDER_VALUE}
                        </p>
                        <h1 className={styles.info__title}>{productById?.productTitle}</h1>
                        <p className={styles.info__author}>{cover.authorText}</p>

                        <List {...statsList} />

                        <p className={styles.desc}>{productById?.description ?? TEXTS.DETAIL_DESC_PLACEHOLDER}</p>

                        {isAuthenticated ? (
                            <>
                                <div className={styles.actions}>
                                    <p className={styles.actions__label}>{TEXTS.DETAIL_YOUR_RATING}</p>
                                    <StarRating
                                        value={productRating.userRating}
                                        interactive
                                        onRate={handleRate}
                                        ariaLabel={TEXTS.DETAIL_YOUR_RATING}
                                    />
                                </div>

                                <div className={styles.actions}>
                                    <p className={styles.actions__label}>{TEXTS.DETAIL_ADD_TO_SHELF}</p>
                                    <BookStatusActions
                                        className={styles.actions__btns}
                                        onStatusChange={handleStatusChange}
                                        size="md"
                                        statusHistory={productState?.statusHistory}
                                        statusId={currentStatusId}
                                    />
                                </div>

                                <div className={styles.share}>
                                    <p className={styles.share__label}>{TEXTS.DETAIL_SHARE_LABEL}</p>
                                    <div className={styles.share__row}>
                                        <input
                                            className={styles.share__input}
                                            type="email"
                                            placeholder={TEXTS.DETAIL_SHARE_PLACEHOLDER}
                                            value={shareEmail}
                                            onChange={handleShareChange}
                                            onKeyDown={handleShareKeyDown}
                                            aria-label={TEXTS.DETAIL_SHARE_LABEL}
                                        />
                                        <Button
                                            className={styles.share__btn}
                                            isDisabled={!shareEmail.trim()}
                                            label={TEXTS.DETAIL_SHARE_BTN}
                                            onClick={handleShareSubmit}
                                            variant="unstyled"
                                        />
                                    </div>
                                </div>
                            </>
                        ) : null}
                    </div>
                </div>
            )}
        </div>
    );
};

export default memo(DetailsForProduct);
