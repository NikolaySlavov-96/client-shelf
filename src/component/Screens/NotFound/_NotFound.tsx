import { memo } from 'react';
import { useNavigate } from 'react-router-dom';

import { BookSpines, Button } from '~/component/atoms';

import { NOT_FOUND_SPINES, ROUT_NAMES, TEXTS } from '~/constants';

import { cx } from '~/Utils';

import styles from './_NotFound.module.css';

const NotFound = () => {
    const navigate = useNavigate();
    const handleHome = () => navigate(ROUT_NAMES.HOME);

    return (
        <div className={cx('flex-col flex-center text-center', styles.wrap)}>
            <BookSpines className={styles.spines} spines={NOT_FOUND_SPINES} />
            <h1 className={cx('text-serif text-7xl text-ink', styles.code)}>{TEXTS.COMMON_NOT_FOUND_TITLE}</h1>
            <p className={cx('text-md text-muted', styles.message)}>{TEXTS.COMMON_NOT_FOUND_SUBTITLE}</p>
            <Button label={TEXTS.COMMON_BACK_TO_HOME} onClick={handleHome} />
        </div>
    );
};

export default memo(NotFound);
