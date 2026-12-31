import { memo } from 'react';

import { Button } from '~/component/atoms';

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
            <Button
                aria-pressed={orientation === EBookOrientation.COVER}
                className="flex-1 text-sm font-medium"
                label={TEXTS.CATALOG_ORIENTATION_COVER}
                onClick={handleCover}
                variant="text"
            />
            <Button
                aria-pressed={orientation === EBookOrientation.SPINE}
                className="flex-1 text-sm font-medium"
                label={TEXTS.CATALOG_ORIENTATION_SPINE}
                onClick={handleSpine}
                variant="text"
            />
        </div>
    );
}

export default memo(LayoutIcon);
