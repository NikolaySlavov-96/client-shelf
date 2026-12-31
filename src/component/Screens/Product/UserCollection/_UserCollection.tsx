import { type ChangeEvent, memo, useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';

import { Avatar, Button, Stat } from '~/component/atoms';

import { Pagination, ProgressBar, ShelfTabs } from '~/component/molecules';

import { ShelfGrid } from '~/component/organisms';

import { ALL_STATUS_ID, getActiveStatusId, getStatusLabel, ROUT_NAMES, SEARCH_NAME, t, TEXTS } from '~/constants';
import { createEnterHandler } from '~/constants/_form';

import { useStatuses, useStoreZ } from '~/hooks';

import styles from './_UserCollection.module.css';

const DEFAULT_GOAL = 12;

const UserCollection = () => {
    const navigate = useNavigate();
    const [searchParams, setSearchParams] = useSearchParams();

    const activeStatusId = getActiveStatusId(searchParams.get(SEARCH_NAME.STATUS));
    const pageParam = Number(searchParams.get(SEARCH_NAME.PAGE));
    const page = Number.isInteger(pageParam) && pageParam > 0 ? pageParam : 1;

    const updateParams = useCallback(
        (mutate: (params: URLSearchParams) => void) => {
            setSearchParams((prev) => {
                const params = new URLSearchParams(prev);
                mutate(params);
                return params;
            });
        },
        [setSearchParams],
    );

    const setPage = useCallback(
        (next: number) => {
            updateParams((p) => {
                if (next <= 1) {
                    p.delete(SEARCH_NAME.PAGE);
                } else {
                    p.set(SEARCH_NAME.PAGE, String(next));
                }
            });
        },
        [updateParams],
    );

    const [friendEmail, setFriendEmail] = useState('');
    const [isEditingGoal, setIsEditingGoal] = useState(false);
    const [goalDraft, setGoalDraft] = useState('');

    const currentYear = new Date().getFullYear();

    const {
        email,
        productCollection,
        fetchProductCollection,
        removeProductState,
        updateShelfStatus,
        statusCounts,
        fetchStatusCounts,
        profile,
        fetchProfile,
        updateReadingGoal,
        pageLimit,
        isLoadingProductCollection,
        goalStatusIds,
        fetchGoalStatusIds,
    } = useStoreZ();
    const { statuses: productStates } = useStatuses();

    const initials = profile?.displayName || email ? (profile?.displayName ?? email).slice(0, 2).toUpperCase() : '';
    const username = profile?.displayName || (email ? email.split('@')[0] : TEXTS.NAV_GUEST);
    const readingGoal = profile?.readingGoal ?? DEFAULT_GOAL;

    // Server-side: re-fetch the current page whenever the tab or page changes
    useEffect(() => {
        fetchProductCollection({
            page,
            limit: pageLimit,
            type: activeStatusId,
            searchContent: '',
        });
    }, [fetchProductCollection, page, pageLimit, activeStatusId]);

    // Accurate per-tab counts come from a lightweight aggregate endpoint
    useEffect(() => {
        fetchStatusCounts();
    }, [fetchStatusCounts]);

    useEffect(() => {
        fetchProfile();
    }, [fetchProfile]);

    useEffect(() => {
        fetchGoalStatusIds();
    }, [fetchGoalStatusIds]);

    const handleSettings = () => navigate(ROUT_NAMES.SETTINGS);
    const handleGoalChange = (event: ChangeEvent<HTMLInputElement>) => setGoalDraft(event.currentTarget.value);
    const handleCancelGoal = () => setIsEditingGoal(false);

    const handleStartEditGoal = useCallback(() => {
        setGoalDraft(String(readingGoal));
        setIsEditingGoal(true);
    }, [readingGoal]);

    const handleSaveGoal = useCallback(async () => {
        const next = parseInt(goalDraft, 10);
        if (Number.isFinite(next) && next >= 1 && next <= 999) {
            await updateReadingGoal(next);
        }
        setIsEditingGoal(false);
    }, [goalDraft, updateReadingGoal]);

    const handleGoalKeyDown = createEnterHandler(handleSaveGoal);

    const countFor = useCallback(
        (statusId: number) => statusCounts.find((c) => c.statusId === statusId)?.count ?? 0,
        [statusCounts],
    );
    const totalCount = useMemo(() => statusCounts.reduce((sum, c) => sum + c.count, 0), [statusCounts]);

    const statusSummaries = useMemo(
        () =>
            productStates.map((status) => ({
                count: countFor(status.id),
                label: getStatusLabel(status),
                value: String(status.id),
            })),
        [countFor, productStates],
    );
    const tabsWithCount = useMemo(() => {
        if (statusSummaries.length === 0) {
            return [];
        }

        return [
            {
                count: totalCount,
                label: TEXTS.SHELF_TAB_ALL,
                value: String(ALL_STATUS_ID),
            },
            ...statusSummaries,
        ];
    }, [statusSummaries, totalCount]);

    const goalProgress = goalStatusIds.reduce((sum, id) => sum + countFor(id), 0);

    const pageCount = Math.ceil(productCollection.count / pageLimit) || 0;

    const handleTabSelect = useCallback(
        (v: string) => {
            const nextStatusId = Number(v);
            if (Number.isFinite(nextStatusId)) {
                updateParams((p) => {
                    if (nextStatusId === ALL_STATUS_ID) {
                        p.delete(SEARCH_NAME.STATUS);
                    } else {
                        p.set(SEARCH_NAME.STATUS, String(nextStatusId));
                    }
                    p.delete(SEARCH_NAME.PAGE); // switching tabs resets to the first page
                });
            }
        },
        [updateParams],
    );

    const handleStatusChange = useCallback(
        (productId: number, nextStatusId: number) => {
            updateShelfStatus(productId, nextStatusId, activeStatusId);
        },
        [updateShelfStatus, activeStatusId],
    );

    const handleFriendView = useCallback(() => {
        if (friendEmail.trim()) {
            navigate(
                `${ROUT_NAMES.REVIEW_PRODUCTS_BY_EMAIL.replace(':email', '')}${encodeURIComponent(friendEmail.trim())}`,
            );
        }
    }, [friendEmail, navigate]);

    const handleFriendChange = (event: ChangeEvent<HTMLInputElement>) => setFriendEmail(event.currentTarget.value);
    const handleFriendKeyDown = createEnterHandler(handleFriendView);

    const statusStats = statusSummaries.map(({ count, label, value: statusId }) => (
        <Stat key={statusId} label={label} value={count} />
    ));

    return (
        <section className={styles.wrap}>
            <header className={styles.header}>
                <Avatar initials={initials} src={profile?.avatarUrl ?? undefined} size="lg" />
                <div className={styles.header__info}>
                    <h1 className={styles.header__name}>{username}</h1>
                    <p className={styles.header__email}>{email}</p>
                    <div className={styles.stats}>
                        <Stat value={totalCount} label={TEXTS.PROFILE_STAT_TOTAL} />
                        {statusStats}
                    </div>
                </div>
                <div className={styles.header__actions}>
                    <Button
                        label={TEXTS.PROFILE_SETTINGS}
                        variant="outline"
                        size="md"
                        onClick={handleSettings}
                        ariaLabel={TEXTS.PROFILE_SETTINGS}
                    />
                </div>
            </header>

            <div className={`flex-align ${styles.goalRow}`}>
                <ProgressBar
                    current={goalProgress}
                    goal={readingGoal}
                    label={t(TEXTS.PROFILE_GOAL_LABEL, { year: currentYear })}
                />
                {isEditingGoal ? (
                    <div className="flex-align">
                        <label className={styles.srOnly} htmlFor="reading-goal">
                            {TEXTS.PROFILE_GOAL_INPUT_LABEL}
                        </label>
                        <input
                            id="reading-goal"
                            className={styles.goalInput}
                            type="number"
                            min={1}
                            max={999}
                            value={goalDraft}
                            onChange={handleGoalChange}
                            onKeyDown={handleGoalKeyDown}
                            autoFocus
                        />
                        <Button
                            className={styles.goalBtn}
                            label={TEXTS.PROFILE_GOAL_SAVE}
                            onClick={handleSaveGoal}
                            variant="unstyled"
                        />
                        <Button
                            className={styles.goalBtn}
                            label={TEXTS.PROFILE_GOAL_CANCEL}
                            onClick={handleCancelGoal}
                            variant="unstyled"
                        />
                    </div>
                ) : (
                    <Button
                        ariaLabel={TEXTS.PROFILE_GOAL_EDIT}
                        className={styles.goalBtn}
                        label={TEXTS.PROFILE_GOAL_EDIT}
                        onClick={handleStartEditGoal}
                        variant="unstyled"
                    />
                )}
            </div>

            <div className={`flex-align ${styles.friendBar}`}>
                <label className={styles.friendBar__label} htmlFor="friend-email">
                    {TEXTS.PROFILE_FRIEND_LABEL}
                </label>
                <input
                    id="friend-email"
                    className={styles.friendBar__input}
                    type="email"
                    placeholder={TEXTS.PROFILE_FRIEND_PLACEHOLDER}
                    value={friendEmail}
                    onChange={handleFriendChange}
                    onKeyDown={handleFriendKeyDown}
                />
                <Button
                    label={TEXTS.PROFILE_FRIEND_BTN}
                    onClick={handleFriendView}
                    ariaLabel={TEXTS.PROFILE_FRIEND_BTN}
                />
            </div>

            <ShelfTabs tabs={tabsWithCount} activeValue={String(activeStatusId)} onSelect={handleTabSelect} />

            {isLoadingProductCollection ? (
                <div className={styles.loading}>{TEXTS.COMMON_LOADING}</div>
            ) : (
                <>
                    <ShelfGrid
                        books={productCollection.rows}
                        onRemove={removeProductState}
                        onStatusChange={handleStatusChange}
                    />
                    <Pagination count={pageCount} page={page} onSubmit={setPage} />
                </>
            )}
        </section>
    );
};

export default memo(UserCollection);
