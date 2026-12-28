import { MemoryRouter } from 'react-router-dom';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { TEXTS } from '~/constants';

import { useStoreZ } from '~/hooks';
import type { IProduct } from '~/Store/Slicers/ProductSlicer.interface';
import { EBookOrientation } from '~/Types/Components';

import ShelfCard from './ShelfCard';

const mockToastWithButton = jest.fn();
const mockToast = jest.fn();

jest.mock('../../../Toasts', () => ({
    ToastWithButton: (args: unknown) => mockToastWithButton(args),
    Toast: (args: unknown) => mockToast(args),
}));

const readStatus = { id: 1, stateName: 'Read', symbol: '' };
const book: IProduct = {
    authors: [{ id: 1, name: 'Frank Herbert' }],
    authorsSeparator: ', ',
    description: null,
    fileId: 1,
    fileSrc: 'Dune cover',
    fileUrl: '/dune.png',
    orientation: EBookOrientation.SPINE,
    pages: null,
    productId: 7,
    productStatus: true,
    productTitle: 'Dune',
    productType: '',
    publishedYear: null,
    statusId: readStatus.id,
};

const openBook = async (onRemove?: (productId: number) => void) => {
    const user = userEvent.setup();
    render(
        <MemoryRouter>
            <ShelfCard book={book} onRemove={onRemove} />
        </MemoryRouter>,
    );
    await user.hover(screen.getByRole('link', { name: book.productTitle }));
    return user;
};

describe('ShelfCard remove', () => {
    beforeEach(() => {
        mockToastWithButton.mockReset();
        mockToast.mockReset();
        useStoreZ.setState({ productStates: [readStatus] });
    });

    afterEach(() => {
        useStoreZ.setState(useStoreZ.getInitialState());
    });

    it('does not render the remove button without onRemove', async () => {
        await openBook();
        expect(screen.getByText(readStatus.stateName)).toBeTruthy();
        expect(screen.queryByRole('button', { name: new RegExp(TEXTS.PROFILE_REMOVE) })).toBeNull();
    });

    it('calls onRemove when the user confirms', async () => {
        mockToastWithButton.mockResolvedValue({ isConfirmed: true });
        const onRemove = jest.fn();

        const user = await openBook(onRemove);
        await user.click(screen.getByRole('button', { name: new RegExp(TEXTS.PROFILE_REMOVE) }));

        await waitFor(() => expect(onRemove).toHaveBeenCalledWith(book.productId));
        expect(mockToast).toHaveBeenCalled();
    });

    it('does not call onRemove when the user cancels', async () => {
        mockToastWithButton.mockResolvedValue({ isConfirmed: false });
        const onRemove = jest.fn();

        const user = await openBook(onRemove);
        await user.click(screen.getByRole('button', { name: new RegExp(TEXTS.PROFILE_REMOVE) }));

        await waitFor(() => expect(mockToastWithButton).toHaveBeenCalled());
        expect(onRemove).not.toHaveBeenCalled();
    });
});
