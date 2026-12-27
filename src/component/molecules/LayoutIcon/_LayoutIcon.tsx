import { memo } from 'react';

import { TEXTS } from '~/constants';

import { cx } from '~/Utils';

import { EBookOrientation } from '~/Types/Components';

import styles from './_LayoutIcon.module.css';

interface ILayoutIconProps {
    onChange: (orientation: EBookOrientation) => void;
    orientation: EBookOrientation;
    className?: string;
}

function LayoutIcon({ className, onChange, orientation }: ILayoutIconProps) {
    const handleCover = () => onChange(EBookOrientation.COVER);
    const handleSpine = () => onChange(EBookOrientation.SPINE);

    return (
        <div
            aria-label={TEXTS.CATALOG_ORIENTATION}
            className={cx('flex rounded-md border-med bg-white', styles.options, className)}
            role="group"
        >
            <button
                aria-pressed={orientation === EBookOrientation.COVER}
                className="flex-1 text-sm font-medium"
                onClick={handleCover}
                type="button"
            >
                {TEXTS.CATALOG_ORIENTATION_COVER}
            </button>
            <button
                aria-pressed={orientation === EBookOrientation.SPINE}
                className="flex-1 text-sm font-medium"
                onClick={handleSpine}
                type="button"
            >
                {TEXTS.CATALOG_ORIENTATION_SPINE}
            </button>
        </div>
    );
}

export default memo(LayoutIcon);
