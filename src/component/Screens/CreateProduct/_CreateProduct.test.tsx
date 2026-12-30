import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { TEXTS } from '~/constants';

import { useStoreZ } from '~/hooks';
import api from '~/services/_api';
import * as InformationToast from '~/Toasts/_InformationToast';
import * as Toast from '~/Toasts/_Toast';
import { EBookOrientation } from '~/Types/Components';

import CreateProduct from './_CreateProduct';

const GENRE = 'Fiction';
const file = new File(['cover'], 'cover.png', { type: 'image/png' });

describe('CreateProduct', () => {
    afterEach(() => {
        jest.restoreAllMocks();
        useStoreZ.setState(useStoreZ.getInitialState());
    });

    it('reports the current creation failure after a successful upload and creation', async () => {
        const user = userEvent.setup();
        const success = jest.spyOn(InformationToast, 'default').mockImplementation(() => undefined);
        const error = jest.spyOn(Toast, 'default').mockImplementation(() => undefined);
        const send = jest
            .spyOn(api, 'post')
            .mockResolvedValueOnce({ fileId: 7 })
            .mockResolvedValueOnce({ productId: 11 })
            .mockResolvedValueOnce({ fileId: 8 })
            .mockRejectedValueOnce(new Error('Creation failed'));
        render(<CreateProduct />);

        await user.type(screen.getByLabelText(TEXTS.CREATE_LABEL_TITLE), 'A volume');
        await user.type(screen.getByLabelText(TEXTS.CREATE_LABEL_GENRE), GENRE);
        await user.type(screen.getByLabelText(TEXTS.CREATE_LABEL_AUTHOR), 'Author{Enter}');
        await user.type(screen.getByLabelText(TEXTS.CREATE_LABEL_SRC), 'Cover');
        await user.upload(screen.getByLabelText(TEXTS.CREATE_LABEL_IMAGE), file);
        const submit = screen.getByRole('button', { name: TEXTS.CREATE_BTN });

        await user.click(submit);
        const body = send.mock.calls[0][1]?.inputData;
        expect(body).toBeInstanceOf(FormData);
        if (body instanceof FormData) {
            expect(body.get('deliverFile')).toEqual(file);
            expect(body.get('src')).toBe('Cover');
        }
        expect(send).toHaveBeenNthCalledWith(2, '/product', {
            inputData: expect.objectContaining({ filesId: [7], genre: GENRE }),
        });
        expect(success).toHaveBeenCalledWith(expect.objectContaining({ title: TEXTS.TOAST_IMAGE_SUCCESS }));

        await user.click(submit);
        expect(error).toHaveBeenCalledWith(expect.objectContaining({ title: 'Creation failed' }));
        expect(success).toHaveBeenCalledTimes(1);
    });

    it('previews the uploaded cover and submits the orientation selected for the new book', async () => {
        const user = userEvent.setup();
        const addProductWithImage = jest.fn();
        useStoreZ.setState({ addProductWithImage });
        render(<CreateProduct />);

        const title = 'First volume';
        await user.type(screen.getByLabelText(TEXTS.CREATE_LABEL_TITLE), title);
        await user.type(screen.getByLabelText(TEXTS.CREATE_LABEL_GENRE), GENRE);
        await user.type(screen.getByLabelText(TEXTS.CREATE_LABEL_AUTHOR), 'Author A{Enter}Author B{Enter}');
        await user.selectOptions(screen.getByLabelText(TEXTS.CREATE_LABEL_AUTHORS_SEPARATOR), ' & ');
        await user.upload(screen.getByLabelText(TEXTS.CREATE_LABEL_IMAGE), file);
        expect(await screen.findByRole('img', { name: title })).toBeTruthy();

        await user.click(screen.getByRole('button', { name: TEXTS.CATALOG_ORIENTATION_SPINE }));
        expect(screen.queryByRole('img')).toBeNull();
        expect(screen.getByText(title)).toBeTruthy();
        expect(screen.getByText('Author A & Author B')).toBeTruthy();
        expect(addProductWithImage).not.toHaveBeenCalled();

        await user.click(screen.getByRole('button', { name: TEXTS.CREATE_BTN }));
        expect(addProductWithImage).toHaveBeenCalledWith(
            expect.objectContaining({ genre: GENRE, orientation: EBookOrientation.SPINE, productTitle: title }),
            expect.objectContaining({ file }),
        );
    });
});
