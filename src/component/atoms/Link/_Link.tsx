import { type ComponentProps, type FC, memo, type ReactNode } from 'react';
import { Link } from 'react-router-dom';

interface ILinkProps extends Pick<
    ComponentProps<typeof Link>,
    'aria-label' | 'onClick' | 'onFocus' | 'onPointerDown' | 'ref'
> {
    children: ReactNode;
    to: string;
    className?: string;
    state?: Record<string, unknown>;
}

const _Link: FC<ILinkProps> = (props) => {
    const { children } = props;

    return <Link {...props}>{children}</Link>;
};

export default memo(_Link);
