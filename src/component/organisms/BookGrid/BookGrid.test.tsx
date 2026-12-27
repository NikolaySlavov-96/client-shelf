import { MemoryRouter } from 'react-router-dom';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { ROUT_NAMES, t, TEXTS } from '~/constants';

import { useStoreZ } from '~/hooks';
import type { IProduct } from '~/Store/Slicers/ProductSlicer.interface';
import { EBookOrientation } from '~/Types/Components';

import BookGrid from './BookGrid';

const book: IProduct = {
    authors: [{ id: 1, name: 'Author' }],
    authorsSeparator: ', ',
    description: null,
    fileId: 1,
    fileSrc: 'First cover',
    fileUrl: '/first.png',
    pages: 0,
    productId: 1,
    productStatus: true,
    productTitle: 'First volume',
    productType: '',
    publishedYear: null,
};
const otherBook = { ...book, fileSrc: 'Second cover', productId: 2, productTitle: 'Second volume' };
const reading = { id: 1, stateName: 'Reading', symbol: '' };

const renderShelf = (books: IProduct[], onStatusChange?: (productId: number, statusId: number) => void) =>
    render(
        <MemoryRouter>
            <BookGrid books={books} isAuthenticated={Boolean(onStatusChange)} onStatusChange={onStatusChange} />
        </MemoryRouter>,
    );

describe('BookGrid', () => {
    beforeEach(() => {
        useStoreZ.setState({ bookOrientations: {}, productStates: [reading] });
    });

    afterEach(() => {
        useStoreZ.setState(useStoreZ.getInitialState());
    });

    it('keeps the selected spine with its book when the catalogue order changes', async () => {
        const user = userEvent.setup();
        const shelf = renderShelf([book, otherBook]);
        await user.hover(screen.getByRole('link', { name: book.productTitle }));
        await user.click(screen.getByRole('button', { name: TEXTS.CATALOG_ORIENTATION_SPINE }));
        shelf.unmount();

        renderShelf([otherBook, book]);
        const link = screen.getByRole('link', { name: book.productTitle });
        expect(within(link).getByText(book.productTitle)).toBeTruthy();
        expect(within(link).queryByRole('img')).toBeNull();
        expect(screen.getByRole('img', { name: otherBook.fileSrc })).toBeTruthy();

        await user.hover(link);
        expect(within(link).getByRole('img', { name: book.fileSrc })).toBeTruthy();
        expect(screen.getByText(book.authors[0].name)).toBeTruthy();
        await user.unhover(link);
        expect(within(link).queryByRole('img')).toBeNull();
    });

    it('opens the preview with keyboard focus and dismisses it with Escape', async () => {
        const user = userEvent.setup();
        renderShelf([{ ...book, fileUrl: '' }]);
        await user.tab();
        expect(screen.getByText(`${TEXTS.DETAIL_PAGES} 0`)).toBeTruthy();
        await user.tab();
        await user.keyboard('{Escape}');
        expect(screen.queryByRole('group', { name: TEXTS.CATALOG_ORIENTATION })).toBeNull();
        expect(document.activeElement).toBe(screen.getByRole('link', { name: book.productTitle }));
    });

    it('previews a spine on the first tap and keeps the link to details', async () => {
        const user = userEvent.setup();
        useStoreZ.getState().setBookOrientation(book.productId, EBookOrientation.SPINE);
        renderShelf([book]);
        const link = screen.getByRole('link', { name: book.productTitle });
        await user.pointer({ keys: '[TouchA]', target: link });
        expect(screen.getByRole('img', { name: book.fileSrc })).toBeTruthy();
        expect(link.getAttribute('href')).toBe(`${ROUT_NAMES.PRODUCT}/${book.productId}`);
    });

    it('sends the selected status without changing the displayed side', async () => {
        const user = userEvent.setup();
        const onStatusChange = jest.fn();
        renderShelf([book], onStatusChange);
        await user.hover(screen.getByRole('link', { name: book.productTitle }));
        const name = t(TEXTS.CATALOG_STATUS, { status: reading.stateName });
        await user.click(screen.getByRole('button', { name }));
        expect(onStatusChange).toHaveBeenCalledWith(book.productId, reading.id);
        expect(useStoreZ.getState().bookOrientations[book.productId]).toBeUndefined();
    });
});
