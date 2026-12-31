import { type ChangeEvent, type InputHTMLAttributes, memo, type ReactElement } from 'react';

import { cx } from '~/Utils';

import styles from './_FormField.module.css';

interface IFormFieldProps {
    id: string;
    label: string;
    className?: string;
}

interface ITextControl extends Omit<InputHTMLAttributes<HTMLInputElement>, 'children' | 'onChange'> {
    onChange: (e: ChangeEvent<HTMLInputElement>) => void;
    value: string;
    children?: never;
}

type TFormFieldProps = IFormFieldProps & (ITextControl | { children: ReactElement });

function FormField({ className, id, label, ...control }: TFormFieldProps) {
    return (
        <div className={cx('flex-col gap-1', styles.field, className)}>
            <label className={cx('text-xs text-secondary font-medium', styles.field__label)} htmlFor={id}>
                {label}
            </label>
            {control.children ?? <input id={id} {...control} />}
        </div>
    );
}

export default memo(FormField);
