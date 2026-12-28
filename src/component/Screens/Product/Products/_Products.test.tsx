import { MemoryRouter } from 'react-router-dom';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { useStoreZ } from '~/hooks';
import { EBrowseMode } from '~/Types/Components';

import Products from './_Products';

const mockFetchProducts = jest.fn();

const MOCK_STATES = [
    { id: 101, stateName: 'Read', symbol: '' },
    { id: 102, stateName: 'Reading', symbol: '' },
    { id: 103, stateName: 'To read', symbol: '' },
];

const renderProducts = () =>
    render(
        <MemoryRouter>
            <Products />
        </MemoryRouter>,
    );

describe('Products status filter', () => {
    beforeEach(() => {
        mockFetchProducts.mockReset();
        useStoreZ.setState({
            browseMode: EBrowseMode.PAGED,
            fetchAllProductStates: jest.fn(),
            fetchProducts: mockFetchProducts,
            isAuthenticated: true,
            productStates: MOCK_STATES,
        });
    });

    afterEach(() => {
        useStoreZ.setState(useStoreZ.getInitialState());
    });

    it('fetches with statusId = null on initial render', () => {
        renderProducts();
        expect(mockFetchProducts).toHaveBeenCalledWith(expect.objectContaining({ statusId: null }));
    });

    it('fetches with the mapped statusId when a status filter is chosen', async () => {
        renderProducts();
        mockFetchProducts.mockClear();

        const readingState = MOCK_STATES.find((s) => s.stateName === 'Reading')!;
        await userEvent.click(screen.getByRole('button', { name: readingState.stateName }));

        expect(mockFetchProducts).toHaveBeenCalledWith(expect.objectContaining({ statusId: readingState.id }));
    });

    it('hides status filters for guests', () => {
        useStoreZ.setState({ isAuthenticated: false });
        renderProducts();
        MOCK_STATES.forEach((s) => {
            expect(screen.queryByRole('button', { name: s.stateName })).toBeNull();
        });
    });
});
