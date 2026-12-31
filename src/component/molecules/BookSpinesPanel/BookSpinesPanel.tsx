import { type FC, memo } from 'react';

import { BookSpines } from '~/component/atoms';

import { BOOK_SPINES, TEXTS } from '~/constants';

import { cx } from '~/Utils';

import styles from './BookSpinesPanel.module.css';

interface IBookSpinesPanelProps {
    tagline: string;
    className?: string;
    quote?: string;
}

const BookSpinesPanel: FC<IBookSpinesPanelProps> = ({ className, tagline, quote = TEXTS.AUTH_LOGIN_QUOTE }) => {
    return (
        <div className={cx('flex-1 flex-col bg-ink relative overflow-hidden', styles.panel, className)}>
            <div className={cx('text-serif text-5xl line-tight text-white', styles.panel__tagline)}>{tagline}</div>
            <div className={styles.panel__content}>
                <BookSpines className={styles.panel__spines} spines={BOOK_SPINES} />
                <p className={cx('text-sm', styles.panel__quote)}>{quote}</p>
            </div>
        </div>
    );
};

export default memo(BookSpinesPanel);
