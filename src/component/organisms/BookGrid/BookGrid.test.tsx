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
const sideBook = { ...book, orientation: EBookOrientation.SPINE };
const reading = { id: 1, stateName: 'Reading', symbol: '' };

const renderShelf = (
    books: IProduct[],
    onStatusChange?: (productId: number, statusId: number) => void,
    onNavigate?: () => void,
) =>
    render(
        <MemoryRouter>
            <BookGrid
                books={books}
                isAuthenticated={Boolean(onStatusChange)}
                onNavigate={onNavigate}
                onStatusChange={onStatusChange}
            />
        </MemoryRouter>,
    );

describe('BookGrid', () => {
    beforeEach(() => {
        useStoreZ.setState({ productStates: [reading] });
    });

    afterEach(() => {
        useStoreZ.setState(useStoreZ.getInitialState());
    });

    it('shows each book using its saved orientation and defaults missing orientations to the front', () => {
        renderShelf([sideBook, otherBook]);
        const side = within(screen.getByRole('link', { name: sideBook.productTitle }));
        const front = within(screen.getByRole('link', { name: otherBook.productTitle }));
        expect(side.getByText(sideBook.productTitle)).toBeTruthy();
        expect(side.getByText(sideBook.authors[0].name)).toBeTruthy();
        expect(side.queryByRole('img')).toBeNull();
        expect(front.getByRole('img', { name: otherBook.fileSrc })).toBeTruthy();
        expect(front.getByText(otherBook.productTitle)).toBeTruthy();
        expect(front.getByText(otherBook.authors[0].name)).toBeTruthy();
    });

    it('shows the front only while hovering a side-facing book and offers no orientation controls', async () => {
        const user = userEvent.setup();
        renderShelf([sideBook]);
        const link = screen.getByRole('link', { name: book.productTitle });
        await user.hover(link);
        expect(within(link).getByRole('img', { name: book.fileSrc })).toBeTruthy();
        expect(within(link).getByText(book.authors[0].name)).toBeTruthy();
        expect(screen.queryByRole('group', { name: TEXTS.CATALOG_ORIENTATION })).toBeNull();
        await user.unhover(link);
        expect(within(link).queryByRole('img')).toBeNull();
    });

    it('opens the preview with keyboard focus and dismisses it with Escape', async () => {
        const user = userEvent.setup();
        renderShelf([sideBook], jest.fn());
        await user.tab();
        expect(screen.getByRole('img', { name: book.fileSrc })).toBeTruthy();
        await user.tab();
        await user.keyboard('{Escape}');
        expect(screen.queryByRole('img')).toBeNull();
        expect(document.activeElement).toBe(screen.getByRole('link', { name: book.productTitle }));
    });

    it('previews the front on first tap and navigates to details on second tap', async () => {
        const user = userEvent.setup();
        const onNavigate = jest.fn();
        renderShelf([sideBook], undefined, onNavigate);
        const link = screen.getByRole('link', { name: book.productTitle });
        await user.pointer({ keys: '[TouchA]', target: link });
        expect(screen.getByRole('img', { name: book.fileSrc })).toBeTruthy();
        expect(onNavigate).not.toHaveBeenCalled();
        expect(link.getAttribute('href')).toBe(`${ROUT_NAMES.PRODUCT}/${book.productId}`);
        await user.pointer({ keys: '[TouchA]', target: link });
        expect(onNavigate).toHaveBeenCalledTimes(1);
    });

    it('sends the selected status without changing the displayed side', async () => {
        const user = userEvent.setup();
        const onStatusChange = jest.fn();
        renderShelf([sideBook], onStatusChange);
        const link = screen.getByRole('link', { name: book.productTitle });
        await user.hover(link);
        const name = t(TEXTS.CATALOG_STATUS, { status: reading.stateName });
        const action = screen.getByRole('button', { name });
        await user.click(action);
        expect(onStatusChange).toHaveBeenCalledWith(book.productId, reading.id);
        await user.keyboard('{Escape}');
        expect(within(link).queryByRole('img')).toBeNull();
    });
});
