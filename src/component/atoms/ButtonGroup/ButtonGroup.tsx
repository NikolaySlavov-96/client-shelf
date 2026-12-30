import { memo, type MouseEvent } from 'react';

import { cx } from '~/Utils';

import type { IListProps } from '~/Types/Components';
import Button from '../Button/_Button';
import List from '../List/_List';

import styles from './ButtonGroup.module.css';

export interface IButtonOption {
    label: string;
    value: string;
    count?: number;
}

export interface IButtonSelection {
    activeValue: string;
    onSelect: (optionValue: string) => void;
    className?: string;
}

interface IButtonGroupProps extends IButtonSelection {
    ariaLabel: string;
    buttonClassName: string;
    options: readonly IButtonOption[];
    role: 'group' | 'tablist';
    countClassName?: string;
}

function ButtonGroup(props: IButtonGroupProps) {
    const { activeValue, ariaLabel, buttonClassName, className, countClassName, onSelect, options, role } = props;
    const handleSelect = (event: MouseEvent<HTMLButtonElement>) => onSelect(event.currentTarget.value);
    const isTabList = role === 'tablist';
    const listProps: IListProps<IButtonOption> = {
        'aria-label': ariaLabel,
        data: options,
        keyExtractor: (option) => option.value,
        renderItem: ({ item }) => {
            const active = item.value === activeValue;
            return (
                <Button
                    aria-pressed={isTabList ? undefined : active}
                    aria-selected={isTabList ? active : undefined}
                    className={cx('transition-fast', styles.group__button, buttonClassName)}
                    onClick={handleSelect}
                    role={isTabList ? 'tab' : undefined}
                    value={item.value}
                    variant="unstyled"
                >
                    {item.label}
                    {item.count === undefined ? null : <span className={countClassName}>{item.count}</span>}
                </Button>
            );
        },
        role,
        style: cx(styles.group, className),
    };

    return <List {...listProps} />;
}

export default memo(ButtonGroup);
