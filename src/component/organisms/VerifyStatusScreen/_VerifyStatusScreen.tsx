import { type FC, memo, useEffect, useRef, useState } from 'react';

import { Button } from '~/component/atoms';

import { StatusCard } from '~/component/molecules';

import { logger } from '~/Utils';

import type { IVerificationResult } from '~/Store/Slicers/AuthSlicer';

type TVerifyState = 'verifying' | 'success' | 'error';

interface IVerifyStatusScreenProps {
    token: string | undefined;
    verify: (token: string) => Promise<IVerificationResult>;
    titles: {
        verifying: string;
        success: string;
        error: string;
    };
    actionLabel: string;
    onAction: (state: Exclude<TVerifyState, 'verifying'>) => void;
    onSuccess?: () => void;
    onError?: (message?: string) => void;
}

const VerifyStatusScreen: FC<IVerifyStatusScreenProps> = ({
    token,
    verify,
    titles,
    actionLabel,
    onAction,
    onSuccess,
    onError,
}) => {
    const [state, setState] = useState<TVerifyState>('verifying');

    const request = useRef<{
        token: string;
        verify: typeof verify;
        result: ReturnType<typeof verify>;
    } | null>(null);

    useEffect(() => {
        if (!token) {
            setState('error');
            onError?.();
            return;
        }
        // StrictMode can restart the effect while the one-use token is already being verified.
        if (request.current?.token !== token || request.current.verify !== verify) {
            request.current = { token, verify, result: verify(token) };
        }
        const { result } = request.current;
        let isActive = true;
        setState('verifying');
        const handleVerification = async () => {
            let verification: IVerificationResult | undefined;
            try {
                verification = await result;
            } catch (error) {
                logger.error('Verification request failed', error);
            }
            if (!isActive) return;
            if (!verification?.ok) {
                setState('error');
                onError?.(verification?.message);
                return;
            }
            setState('success');
            onSuccess?.();
        };
        void handleVerification();
        return () => {
            isActive = false;
        };
    }, [token, verify, onSuccess, onError]);

    const handleAction = () => {
        if (state !== 'verifying') onAction(state);
    };

    const title = state === 'verifying' ? titles.verifying : state === 'success' ? titles.success : titles.error;

    return (
        <StatusCard
            title={title}
            action={
                state !== 'verifying' ? (
                    <Button label={actionLabel} variant="primary" size="md" onClick={handleAction} />
                ) : null
            }
        />
    );
};

export default memo(VerifyStatusScreen);
