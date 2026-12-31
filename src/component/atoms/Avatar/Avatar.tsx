import { cx } from '~/Utils';

import styles from './Avatar.module.css';

type TAvatarSize = 'sm' | 'lg';

interface IAvatarProps {
    initials: string;
    src?: string;
    size?: TAvatarSize;
    className?: string;
}

function Avatar({ initials, src, size = 'sm', className }: IAvatarProps) {
    return (
        <div
            className={cx('flex-center', styles.avatar, styles[`avatar--${size}`], className)}
            aria-label={initials}
            role="img"
        >
            {src ? <img alt={initials} className={styles.avatar__image} src={src} /> : initials}
        </div>
    );
}

export default Avatar;
