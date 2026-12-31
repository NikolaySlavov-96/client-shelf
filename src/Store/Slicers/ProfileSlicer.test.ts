import { useStoreZ } from '~/hooks';
import api from '~/services/_api';

describe('Avatar upload', () => {
    afterEach(() => {
        jest.restoreAllMocks();
        useStoreZ.setState(useStoreZ.getInitialState());
    });

    it('updates the profile with the identifier from a successful upload only', async () => {
        const file = new File(['image'], 'avatar.png');
        const { uploadAvatar } = useStoreZ.getState();
        jest.spyOn(api, 'post').mockRejectedValueOnce(new Error('Upload failed')).mockResolvedValue({ fileId: 31 });
        const update = jest.spyOn(api, 'patch').mockResolvedValue({ avatarFileId: 31 });

        await expect(uploadAvatar(file, file.name)).resolves.toBe(false);
        expect(update).not.toHaveBeenCalled();
        await expect(uploadAvatar(file, file.name)).resolves.toBe(true);
        expect(update).toHaveBeenCalledWith('/profile', { inputData: { avatarFileId: 31 } });
    });
});
