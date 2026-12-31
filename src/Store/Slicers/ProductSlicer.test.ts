import { useStoreZ } from '~/hooks';
import api from '~/services/_api';
import * as Toast from '~/Toasts/_Toast';

const NOW = '2025-01-02T00:00:00.000Z';
const reading = { id: 2, stateName: 'Reading', symbol: '' };
const read = { id: 3, stateName: 'Read', symbol: '' };
const book = { ...useStoreZ.getInitialState().productById, productId: 7, statusId: reading.id };
const shelfBook = {
    ...book,
    email: '',
    productStateId: reading.id,
    productStateStatus: false,
    statusId: null,
    userId: 1,
};
const productCollection = { count: 1, rows: [shelfBook] };
const productSearch = { count: 1, rows: [book] };
const statusCounts = [{ statusId: reading.id, count: 1 }];

describe('Product actions', () => {
    beforeEach(() => {
        jest.useFakeTimers({ now: new Date(NOW) });
        jest.spyOn(Toast, 'default').mockImplementation(() => undefined);
    });

    afterEach(() => {
        jest.useRealTimers();
        jest.restoreAllMocks();
        useStoreZ.setState(useStoreZ.getInitialState());
    });

    it('shares pending status requests for guests and retries after a failure', async () => {
        const get = jest.spyOn(api, 'get').mockRejectedValueOnce(new Error('Unavailable')).mockResolvedValue([reading]);
        const { fetchAllProductStates } = useStoreZ.getState();
        const first = fetchAllProductStates();
        expect(fetchAllProductStates()).toBe(first);
        await first;
        expect(useStoreZ.getState().productStates).toEqual([]);

        await fetchAllProductStates();
        await fetchAllProductStates();
        expect(useStoreZ.getState().productStates).toEqual([reading]);
        expect(get).toHaveBeenCalledTimes(2);
    });

    it('only updates catalogue history and counts after a successful change', async () => {
        const post = jest.spyOn(api, 'post').mockRejectedValueOnce(new Error('Failed')).mockResolvedValue({});
        const products = { count: 1, rows: [book] };
        useStoreZ.setState({ productById: book, products, statusCounts });
        const { addingProductState } = useStoreZ.getState();

        await addingProductState(String(book.productId), String(reading.id));
        expect(post).not.toHaveBeenCalled();
        await addingProductState(String(book.productId), String(read.id));
        expect(useStoreZ.getState()).toMatchObject({ products, statusCounts });

        const saved = addingProductState(String(book.productId), String(read.id));
        expect(useStoreZ.getState().products.rows[0]).toEqual(book);
        await saved;
        const entry = { statusId: read.id, createdAt: NOW };
        expect(useStoreZ.getState()).toMatchObject({
            productState: { stateId: read.id, statusHistory: [entry] },
            products: { count: 1, rows: [{ ...book, statusHistory: [entry], statusId: read.id }] },
            statusCounts: [
                { statusId: reading.id, count: 0 },
                { statusId: read.id, count: 1 },
            ],
        });
    });

    it('removes a result from the filtered catalogue once it changes status', async () => {
        jest.spyOn(api, 'post').mockResolvedValue({});
        useStoreZ.setState({ products: { count: 1, rows: [book] }, statusCounts });
        await useStoreZ.getState().addingProductState(String(book.productId), String(read.id), reading.id);
        expect(useStoreZ.getState().products).toEqual({ count: 0, rows: [] });
    });

    it('can restore the original status in details after changing a search result on the shelf', async () => {
        const post = jest.spyOn(api, 'post').mockResolvedValue({});
        const statusHistory = [{ createdAt: NOW, statusId: read.id }];
        jest.spyOn(api, 'get').mockResolvedValue({ statusHistory, statusId: read.id });
        useStoreZ.setState({ productCollection, productSearch, statusCounts });
        const { addingProductState, fetchProductState, updateShelfStatus } = useStoreZ.getState();

        await updateShelfStatus(book.productId, read.id, reading.id);
        expect(useStoreZ.getState().productSearch.rows[0]).toMatchObject({ statusHistory, statusId: read.id });
        useStoreZ.setState({ productById: book, productSearch });
        const productId = String(book.productId);
        await fetchProductState(productId);
        expect(useStoreZ.getState().productSearch.rows[0].statusId).toBe(read.id);
        await expect(addingProductState(productId, String(reading.id))).resolves.toBe(true);

        expect(post).toHaveBeenLastCalledWith('/product/status', {
            inputData: { productId, statusId: String(reading.id) },
        });
        expect(useStoreZ.getState()).toMatchObject({
            productSearch: { rows: [{ statusId: reading.id }] },
            productState: {
                stateId: reading.id,
                statusHistory: [...statusHistory, { createdAt: NOW, statusId: reading.id }],
            },
            statusCounts: [...statusCounts, { statusId: read.id, count: 0 }],
        });
    });

    it('restores a failed removal and refreshes the counts only on successful removal', async () => {
        jest.spyOn(api, 'remove').mockRejectedValueOnce(new Error('Failed')).mockResolvedValue({});
        const get = jest.spyOn(api, 'get').mockResolvedValue([]);
        useStoreZ.setState({ productCollection, productSearch, statusCounts });
        const { removeProductState } = useStoreZ.getState();

        const failed = removeProductState(book.productId);
        expect(useStoreZ.getState().productCollection).toEqual({ count: 0, rows: [] });
        await expect(failed).resolves.toBe(false);
        expect(useStoreZ.getState().productCollection).toEqual(productCollection);
        expect(useStoreZ.getState().productSearch).toEqual(productSearch);
        expect(get).not.toHaveBeenCalled();

        await expect(removeProductState(book.productId)).resolves.toBe(true);
        expect(useStoreZ.getState().productCollection).toEqual({ count: 0, rows: [] });
        expect(useStoreZ.getState().productSearch.rows[0].statusId).toBeNull();
        expect(get).toHaveBeenCalledWith('/product/status/counts');
        expect(useStoreZ.getState().statusCounts).toEqual([]);
    });

    it('does not create a book when its file upload fails', async () => {
        const post = jest.spyOn(api, 'post').mockRejectedValue(new Error('Upload failed'));
        const { addProductWithImage } = useStoreZ.getState();
        const created = await addProductWithImage(
            { authors: ['Author'], genre: 'Fiction', productTitle: 'Title' },
            { file: new File(['cover'], 'cover.png'), name: 'Cover' },
        );
        expect(created).toBe(false);
        expect(post).toHaveBeenCalledTimes(1);
        expect(useStoreZ.getState().isLoadingProductAddition).toBe(false);
    });
});
