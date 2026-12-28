import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { TEXTS } from '~/constants';

import { useStoreZ } from '~/hooks';
import { EBookOrientation } from '~/Types/Components';

import CreateProduct from './_CreateProduct';

describe('CreateProduct', () => {
    afterEach(() => {
        useStoreZ.setState(useStoreZ.getInitialState());
    });

    it('previews the uploaded cover and submits the orientation selected for the new book', async () => {
        const user = userEvent.setup();
        const addProductWithImage = jest.fn();
        useStoreZ.setState({ addProductWithImage });
        render(<CreateProduct />);

        const title = 'First volume';
        const genre = 'Fiction';
        const file = new File(['cover'], 'cover.png', { type: 'image/png' });
        await user.type(screen.getByLabelText(TEXTS.CREATE_LABEL_TITLE), title);
        await user.type(screen.getByLabelText(TEXTS.CREATE_LABEL_GENRE), genre);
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
            expect.objectContaining({ genre, orientation: EBookOrientation.SPINE, productTitle: title }),
            expect.objectContaining({ file }),
        );
    });
});
