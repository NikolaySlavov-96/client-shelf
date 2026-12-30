import { StrictMode } from 'react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { render, screen } from '@testing-library/react';

import { ROUT_NAMES, ServerError, TEXTS } from '~/constants';

import api from '~/services/_api';

import VerifyAccount from './_VerifyAccount';

const renderVerification = () =>
    render(
        <StrictMode>
            <MemoryRouter initialEntries={[ROUT_NAMES.VERIFY_TOKEN.replace(':verifyToken', 'example')]}>
                <Routes>
                    <Route element={<VerifyAccount />} path={ROUT_NAMES.VERIFY_TOKEN} />
                </Routes>
            </MemoryRouter>
        </StrictMode>,
    );

describe('Account verification', () => {
    afterEach(() => {
        jest.restoreAllMocks();
    });

    it('shows an error after a rejected verification request', async () => {
        jest.spyOn(api, 'post').mockRejectedValue(ServerError.INVALID_TOKEN);
        renderVerification();

        expect(await screen.findByText(TEXTS.TOAST_GENERIC_ERROR)).toBeInTheDocument();
        expect(screen.queryByText(TEXTS.TOAST_REGISTER_SUCCESS)).toBeNull();
    });

    it('does not accept an unsuccessful message code as verification', async () => {
        jest.spyOn(api, 'post').mockResolvedValue(ServerError.EXPIRED_TOKEN);
        renderVerification();

        expect(await screen.findByText(TEXTS.TOAST_GENERIC_ERROR)).toBeInTheDocument();
    });

    it('submits the one-use token once and displays a confirmed success', async () => {
        const send = jest.spyOn(api, 'post').mockResolvedValue(ServerError.SUCCESSFULLY_VERIFY_ACCOUNT);
        renderVerification();

        expect(await screen.findByText(TEXTS.TOAST_REGISTER_SUCCESS)).toBeInTheDocument();
        expect(send).toHaveBeenCalledTimes(1);
    });
});
