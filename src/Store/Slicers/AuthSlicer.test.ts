import { ServerError } from '~/constants';

import { useStoreZ } from '~/hooks';
import api from '~/services/_api';

const userInfo = {
    _id: 42,
    accessToken: 'example-access',
    email: 'reader@example.test',
    isVerify: true,
    refreshToken: 'example-refresh',
    role: 'user',
};

const session = {
    email: userInfo.email,
    isAuthenticated: true,
    isVerifyUser: true,
    refreshToken: userInfo.refreshToken,
    token: userInfo.accessToken,
    userRole: userInfo.role,
};

describe('Sign-in results', () => {
    afterEach(() => {
        jest.restoreAllMocks();
        useStoreZ.setState(useStoreZ.getInitialState());
    });

    it.each([
        { account: userInfo, expectedId: String(userInfo._id) },
        { account: { ...userInfo, id: 0 }, expectedId: '0' },
    ])('returns the login response and starts a session for user $expectedId', async ({ account, expectedId }) => {
        const credentials = { email: account.email, password: '<password>' };
        const response = { ...ServerError.SUCCESSFULLY_LOGIN, userInfo: account };
        const post = jest.spyOn(api, 'post').mockResolvedValue(response);
        const { onSubmitLogin } = useStoreZ.getState();

        await expect(onSubmitLogin(credentials)).resolves.toEqual(response);
        expect(post).toHaveBeenCalledWith('/auth/login', { inputData: credentials });
        expect(useStoreZ.getState()).toMatchObject({ ...session, userId: expectedId });
    });

    it('uses the fallback identifier and returns a verification result for a magic link', async () => {
        jest.spyOn(api, 'post').mockResolvedValue({ ...ServerError.SUCCESSFULLY_LOGIN, userInfo });
        await expect(useStoreZ.getState().verifyMagicLink('example')).resolves.toEqual({ ok: true });
        expect(useStoreZ.getState()).toMatchObject({ ...session, userId: String(userInfo._id) });
    });

    it('leaves the session empty on an invalid magic link and preserves the failure reason', async () => {
        const message = 'Invalid link';
        jest.spyOn(api, 'post').mockRejectedValue({ message });
        await expect(useStoreZ.getState().verifyMagicLink('example')).resolves.toEqual({ ok: false, message });
        expect(useStoreZ.getState().isAuthenticated).toBe(false);
    });

    it('rejects a missing account verification token without making a request', async () => {
        const send = jest.spyOn(api, 'post').mockResolvedValue(ServerError.SUCCESSFULLY_VERIFY_ACCOUNT);
        await expect(useStoreZ.getState().verifyAccountWithToken(undefined)).resolves.toEqual({ ok: false });
        expect(send).not.toHaveBeenCalled();
    });
});
