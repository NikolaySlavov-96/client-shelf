import { MemoryRouter } from 'react-router-dom';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import NavBar from '~/component/molecules/NavBar/NavBar';

import { MODAL_NAMES, ROUT_NAMES, SEARCH_NAME, t, TEXTS } from '~/constants';

import { useStoreZ } from '~/hooks';
import api from '~/services/_api';
import * as Toast from '~/Toasts/_Toast';

import SearchModal from './SearchModal';

const reading = { id: 2, stateName: 'Reading', symbol: '' };
const read = { id: 3, stateName: 'Read', symbol: '' };
const NOW = '2025-01-02T00:00:00.000Z';
const book = {
    ...useStoreZ.getInitialState().productById,
    authors: [{ id: 1, name: 'Author' }],
    productId: 7,
    productTitle: 'A volume',
    statusId: reading.id,
};
const shelfBook = {
    ...book,
    email: '',
    productStateId: reading.id,
    productStateStatus: false,
    statusId: null,
    userId: 1,
};
const READING_ACTION = t(TEXTS.CATALOG_STATUS, { status: reading.stateName });
const READ_ACTION = t(TEXTS.CATALOG_STATUS, { status: read.stateName });
const counts = [{ statusId: reading.id, count: 1 }];

describe('Book search', () => {
    beforeEach(() => {
        jest.spyOn(Date.prototype, 'toISOString').mockReturnValue(NOW);
        jest.spyOn(Toast, 'default').mockImplementation(() => undefined);
        useStoreZ.setState({
            isAuthenticated: true,
            isVisible: true,
            modalName: MODAL_NAMES.SEARCH,
            modalPayload: { scope: 'shelf' },
            productCollection: { count: 1, rows: [shelfBook] },
            productStates: [reading, read],
            statusCounts: counts,
        });
    });

    afterEach(() => {
        jest.restoreAllMocks();
        useStoreZ.setState(useStoreZ.getInitialState());
    });

    it('uses the shelf status in author results and restores a filtered book when saving fails', async () => {
        const user = userEvent.setup();
        let rejectChange: ((reason: Error) => void) | undefined;
        const post = jest.spyOn(api, 'post').mockImplementation(
            () =>
                new Promise<never>((_, reject) => {
                    rejectChange = reject;
                }),
        );
        useStoreZ.getState().closeModal();
        const filteredShelf = `${ROUT_NAMES.USER_COLLECTION}?${SEARCH_NAME.STATUS}=${reading.id}`;
        render(
            <MemoryRouter initialEntries={[filteredShelf]}>
                <NavBar />
                <SearchModal />
            </MemoryRouter>,
        );
        await user.click(screen.getByRole('button', { name: TEXTS.NAV_SEARCH_TRIGGER }));
        await user.type(screen.getByRole('textbox'), '  aUtHoR  ');
        await user.hover(screen.getByRole('link', { name: book.productTitle }));
        const current = screen.getByRole('button', { name: READING_ACTION, pressed: true });
        await user.click(current);
        expect(post).not.toHaveBeenCalled();

        await user.click(screen.getByRole('button', { name: READ_ACTION }));
        expect(post).toHaveBeenCalledWith('/product/status', {
            inputData: { productId: String(book.productId), statusId: String(read.id) },
        });
        expect(screen.getByText(TEXTS.SEARCH_EMPTY)).toBeInTheDocument();
        expect(useStoreZ.getState().productCollection).toEqual({ count: 0, rows: [] });

        rejectChange?.(new Error('Status rejected'));
        await user.hover(await screen.findByRole('link', { name: book.productTitle }));
        expect(screen.getByRole('button', { name: READING_ACTION, pressed: true })).toBeInTheDocument();
        expect(useStoreZ.getState().statusCounts).toEqual(counts);
    });

    it('keeps the changed book in All and updates the collection and its history', async () => {
        const user = userEvent.setup();
        jest.spyOn(api, 'post').mockResolvedValue({});
        render(
            <MemoryRouter>
                <SearchModal />
            </MemoryRouter>,
        );
        await user.hover(screen.getByRole('link', { name: book.productTitle }));
        await user.click(screen.getByRole('button', { name: READ_ACTION }));
        expect(await screen.findByRole('button', { name: READ_ACTION, pressed: true })).toBeInTheDocument();
        const { productCollection } = useStoreZ.getState();
        expect(productCollection.rows[0]).toMatchObject({
            productStateId: read.id,
            statusHistory: [{ statusId: read.id, createdAt: NOW }],
            statusId: null,
        });
    });

    it('saves both changes to a catalogue search result and preserves unrelated book details', async () => {
        const user = userEvent.setup();
        const productById = { ...book, productId: 8, productTitle: 'Another volume', statusId: null };
        const productState = { stateId: 0, statusHistory: [] };
        const products = { count: 1, rows: [productById] };
        useStoreZ.setState({ modalPayload: { scope: 'catalog' }, productById, productState, products });
        jest.spyOn(api, 'get').mockResolvedValue({ count: 1, rows: [book] });
        const post = jest.spyOn(api, 'post').mockResolvedValue({});
        render(
            <MemoryRouter>
                <SearchModal />
            </MemoryRouter>,
        );

        await user.hover(await screen.findByRole('link', { name: book.productTitle }));
        await user.click(screen.getByRole('button', { name: READ_ACTION }));
        expect(await screen.findByRole('button', { name: READ_ACTION, pressed: true })).toBeInTheDocument();
        expect(useStoreZ.getState().productState).toEqual(productState);
        await user.click(screen.getByRole('button', { name: READING_ACTION }));
        expect(await screen.findByRole('button', { name: READING_ACTION, pressed: true })).toBeInTheDocument();

        const statusHistory = [read, reading].map(({ id }) => ({ createdAt: NOW, statusId: id }));
        expect(post).toHaveBeenCalledTimes(2);
        expect(post).toHaveBeenLastCalledWith('/product/status', {
            inputData: { productId: String(book.productId), statusId: String(reading.id) },
        });
        expect(useStoreZ.getState()).toMatchObject({
            productSearch: { count: 1, rows: [{ ...book, statusHistory }] },
            productState,
            products,
            statusCounts: [...counts, { statusId: read.id, count: 0 }],
        });
    });
});
