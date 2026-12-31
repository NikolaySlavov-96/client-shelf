import { type StateCreator } from 'zustand';

import { ALL_STATUS_ID, isSameStatus, TEXTS } from '~/constants';

import { createLogger } from '~/Utils';

import { FileService as fileService, ProductService as productService } from '~/services';
import { Toast } from '~/Toasts';
import { ESwalIcon } from '~/Types/Swal';

const log = createLogger('ProductSlicer');

const showActionError = (err: unknown) => {
    const message = (err as { message?: string })?.message;
    Toast({ title: message ?? TEXTS.TOAST_GENERIC_ERROR, typeIcon: ESwalIcon.ERROR });
};

import {
    type IAddProductWithImage,
    type IFetchQueryParams,
    type IFetchSearchParams,
    type IProduct,
    type IProductEmailType,
    type IProductRating,
    type IProductWithState,
    type IState,
    type IStatusCount,
    type IStatusHistoryEntry,
} from './ProductSlicer.interface';

export interface IProductSlicer {
    isLoadingProducts: boolean;
    isLoadingProductByEmails: boolean;
    isLoadingProduct: boolean;
    isLoadingProductState: boolean;
    isLoadingProductCollection: boolean;
    isLoadingProductAddition: boolean;
    isAddingProductState: boolean;
    isLoadingProductSearch: boolean;

    productStates: IState[];
    fetchAllProductStates: () => Promise<void>;

    productByEmail: { count: number; rows: IProductEmailType[] };
    fetchProductsForEmail: (data: IFetchSearchParams) => void;

    products: { count: number; rows: IProduct[] };
    fetchProducts: (data: IFetchSearchParams) => void;

    productSearch: { count: number; rows: IProduct[] };
    fetchProductSearch: (data: IFetchSearchParams) => void;
    fetchProductsThrough: (data: {
        throughPage: number;
        limit: number;
        searchContent: string;
        statusId?: number | null;
    }) => void;

    productById: IProduct;
    fetchProductById: (id: string) => void;

    productState: { stateId: number; statusHistory: IStatusHistoryEntry[] };
    fetchProductState: (id: string) => Promise<void>;
    addingProductState: (id: string, state: string, activeFilterId?: number | null) => Promise<boolean>;

    productRating: IProductRating;
    fetchProductRating: (id: string) => void;
    rateProduct: (id: string, rating: number) => Promise<void>;

    productCollection: { count: number; rows: IProductWithState[] };
    fetchProductCollection: (data: IFetchQueryParams) => void;
    removeProductState: (productId: number) => Promise<boolean>;
    updateShelfStatus: (productId: number, nextStatusId: number, activeStatusId?: number | null) => Promise<void>;

    statusCounts: IStatusCount[];
    fetchStatusCounts: () => void;

    addProductWithImage: (
        data: IAddProductWithImage['data'],
        fileData: IAddProductWithImage['fileDate'],
    ) => Promise<boolean>;
}

const mergeProductRows = (existing: IProduct[], incoming: IProduct[]): IProduct[] => {
    const seen = new Set(existing.map((p) => p.productId));
    return [...existing, ...incoming.filter((p) => !seen.has(p.productId))];
};

let statusesRequest: Promise<void> | null = null;
let latestProductsFetchId = 0;
let latestProductSearchFetchId = 0;
let loadedProductsQuerySignature: string | null = null;
const buildProductsQuerySignature = (searchContent: string, statusId?: number | null) =>
    `${searchContent}|${statusId ?? ''}`;

const SERVER_MAX_LIMIT = 140;

const recountStatuses = (
    counts: IStatusCount[],
    previousStatusId: number | null,
    nextStatusId: number,
): IStatusCount[] => {
    const byId = new Map(counts.map((c) => [c.statusId, c.count]));
    if (previousStatusId !== null) {
        byId.set(previousStatusId, Math.max(0, (byId.get(previousStatusId) ?? 0) - 1));
    }
    byId.set(nextStatusId, (byId.get(nextStatusId) ?? 0) + 1);
    return Array.from(byId.entries()).map(([statusId, count]) => ({ statusId, count }));
};

const createBookMatcher = (productId: number) => (row: IProduct) => row.productId === productId;

const buildStatusUpdate = (
    productId: number,
    nextStatusId: number | null,
    updateHistory: (history: IStatusHistoryEntry[]) => IStatusHistoryEntry[],
) => {
    const matchesBook = createBookMatcher(productId);
    const updatePage = <T extends IProduct>(
        page: { count: number; rows: T[] },
        key: 'productStateId' | 'statusId',
        activeStatusId: number | null = null,
    ) => {
        if (!page.rows.some(matchesBook)) return page;
        const leavesFilter =
            activeStatusId !== null && activeStatusId !== ALL_STATUS_ID && activeStatusId !== nextStatusId;
        if (leavesFilter) {
            const rows = page.rows.filter((row) => !matchesBook(row));
            return { count: Math.max(0, page.count - (page.rows.length - rows.length)), rows };
        }
        const rows = page.rows.map((row) =>
            matchesBook(row)
                ? { ...row, [key]: nextStatusId, statusHistory: updateHistory(row.statusHistory ?? []) }
                : row,
        );
        return { ...page, rows };
    };

    const updateLists = (store: IProductSlicer, activeStatusId: number | null = null) => ({
        productSearch: updatePage(store.productSearch, 'statusId'),
        products: updatePage(store.products, 'statusId', activeStatusId),
    });
    const updateCatalogue = (store: IProductSlicer, activeStatusId: number | null = null) => ({
        ...updateLists(store, activeStatusId),
        productState: matchesBook(store.productById)
            ? { stateId: nextStatusId ?? 0, statusHistory: updateHistory(store.productState.statusHistory) }
            : store.productState,
    });

    return { updateCatalogue, updateLists, updatePage };
};

const prepareStatusChange = (productId: number, nextStatusId: number, previousStatusId: number | null) => {
    if (isSameStatus(previousStatusId, nextStatusId)) return null;

    const entry = { createdAt: new Date().toISOString(), statusId: nextStatusId };
    return {
        ...buildStatusUpdate(productId, nextStatusId, (history) => [...history, entry]),
        request: { productId: String(productId), statusId: String(nextStatusId) },
        updateCounts: (counts: IStatusCount[]) => recountStatuses(counts, previousStatusId, nextStatusId),
    };
};

const createProductSlicer: StateCreator<IProductSlicer> = (set, get) => ({
    isLoadingProducts: false,
    isLoadingProductByEmails: false,
    isLoadingProduct: false,
    isLoadingProductState: false,
    isLoadingProductCollection: false,
    isLoadingProductAddition: false,
    isAddingProductState: false,
    isLoadingProductSearch: false,

    productStates: [],
    fetchAllProductStates: () => {
        if (get().productStates.length) return Promise.resolve();
        if (statusesRequest) return statusesRequest;
        const loadStatuses = async () => {
            try {
                const productStates = await productService.getAllStatus();
                set({ productStates });
            } catch (error) {
                log.error('Failed to load product statuses', error);
            } finally {
                statusesRequest = null;
            }
        };
        statusesRequest = loadStatuses();
        return statusesRequest;
    },

    productByEmail: { count: 0, rows: [] },
    fetchProductsForEmail: async (data) => {
        set({ isLoadingProductByEmails: true });
        try {
            const result = await productService.searchProductByEmailOnUser(data);
            set({ productByEmail: result });
        } catch (err) {
            log.error('fetchProductsForEmail error --->: ', err);
        } finally {
            set({ isLoadingProductByEmails: false });
        }
    },

    products: { count: 0, rows: [] },
    fetchProducts: async (data) => {
        const requestId = ++latestProductsFetchId;
        const querySignature = buildProductsQuerySignature(data.searchContent, data.statusId);
        set({ isLoadingProducts: true });
        try {
            const result = await productService.getProducts(data);
            if (requestId !== latestProductsFetchId) return; // a newer fetch superseded this one
            if (data.append && loadedProductsQuerySignature !== querySignature) return; // never append onto a different query's rows
            set((state) =>
                data.append
                    ? { products: { count: result.count, rows: mergeProductRows(state.products.rows, result.rows) } }
                    : { products: result },
            );
            loadedProductsQuerySignature = querySignature;
        } catch (err) {
            log.error('fetchProducts error --->: ', err);
        } finally {
            if (requestId === latestProductsFetchId) set({ isLoadingProducts: false });
        }
    },

    productSearch: { count: 0, rows: [] },
    fetchProductSearch: async (data) => {
        const requestId = ++latestProductSearchFetchId;
        set({ isLoadingProductSearch: true });
        try {
            const result = await productService.getProducts(data);
            if (requestId !== latestProductSearchFetchId) return; // a newer search superseded this one
            set({ productSearch: result });
        } catch (err) {
            log.error('fetchProductSearch error --->: ', err);
        } finally {
            if (requestId === latestProductSearchFetchId) set({ isLoadingProductSearch: false });
        }
    },

    fetchProductsThrough: async ({ throughPage, limit, searchContent, statusId }) => {
        const requestId = ++latestProductsFetchId;
        const querySignature = buildProductsQuerySignature(searchContent, statusId);
        set({ isLoadingProducts: true });
        try {
            const targetRows = throughPage * limit;
            const chunkPages = Math.max(1, Math.floor(SERVER_MAX_LIMIT / limit));
            const chunkLimit = Math.min(chunkPages * limit, targetRows);

            let rows: IProduct[] = [];
            let count = 0;
            for (let page = 1; rows.length < targetRows; page++) {
                const result = await productService.getProducts({ page, limit: chunkLimit, searchContent, statusId });
                if (requestId !== latestProductsFetchId) return; // a newer fetch superseded this one
                count = result.count;
                rows = mergeProductRows(rows, result.rows);
                if (result.rows.length < chunkLimit) break; // reached the end of the catalog
            }

            if (requestId === latestProductsFetchId) {
                set({ products: { count, rows } });
                loadedProductsQuerySignature = querySignature;
            }
        } catch (err) {
            log.error('fetchProductsThrough error --->: ', err);
        } finally {
            if (requestId === latestProductsFetchId) set({ isLoadingProducts: false });
        }
    },

    productById: {
        productId: 0,
        productType: '',
        productStatus: false,
        productTitle: '',
        pages: null,
        publishedYear: null,
        description: null,
        ratingAverage: 0,
        ratingCount: 0,
        authors: [],
        authorsSeparator: ',',
        fileUrl: '',
        fileId: 0,
        fileSrc: '',
    },
    fetchProductById: async (id) => {
        set({ isLoadingProduct: true });
        try {
            const { products } = get();
            const cachedProduct = products.rows.find(createBookMatcher(Number(id)));
            if (cachedProduct) set({ productById: cachedProduct });

            const resultFromRequest = await productService.getProduct(id);
            set({ productById: resultFromRequest });
        } catch (err) {
            log.error('fetchProductById error --->: ', err);
        } finally {
            set({ isLoadingProduct: false });
        }
    },

    productState: { stateId: 0, statusHistory: [] },
    fetchProductState: async (id) => {
        set({ isLoadingProductState: true });
        try {
            const result = await productService.getProductStatus(id);
            const statusHistory = result.statusHistory ?? [];
            const { updateLists } = buildStatusUpdate(Number(id), result.statusId, () => statusHistory);
            set((store) => ({
                ...updateLists(store),
                productState: { stateId: result.statusId ?? 0, statusHistory },
            }));
        } catch (err) {
            log.error('fetchProductState error --->: ', err);
        } finally {
            set({ isLoadingProductState: false });
        }
    },
    addingProductState: async (id, state, activeStatusId = null) => {
        const { products, productById, productSearch, productState } = get();
        const productId = Number(id);
        const nextStatusId = Number(state);
        const matchesBook = createBookMatcher(productId);
        const current = products.rows.find(matchesBook) ?? productSearch.rows.find(matchesBook);
        const detailStatusId = matchesBook(productById) && productState.stateId ? productState.stateId : null;
        const previousStatusId = current ? (current.statusId ?? null) : detailStatusId;
        const change = prepareStatusChange(productId, nextStatusId, previousStatusId);
        if (!change) return false;

        set({ isAddingProductState: true });
        try {
            await productService.addStatusOnProduct(change.request);
            set((store) => ({
                ...change.updateCatalogue(store, activeStatusId),
                statusCounts: change.updateCounts(store.statusCounts),
            }));
            return true;
        } catch (err) {
            log.error('addingProductState error --->: ', err);
            showActionError(err);
            return false;
        } finally {
            set({ isAddingProductState: false });
        }
    },

    productRating: { average: 0, count: 0, userRating: 0 },
    fetchProductRating: async (id) => {
        try {
            const result = await productService.getProductRating(id);
            set({ productRating: result });
        } catch (err) {
            log.error('fetchProductRating error --->: ', err);
        }
    },
    rateProduct: async (id, rating) => {
        const { productRating } = get();
        const previous = productRating;

        set({ productRating: { ...productRating, userRating: rating } });

        try {
            const result = await productService.rateProduct(id, rating);
            set({ productRating: result });
        } catch (err) {
            log.error('rateProduct error --->: ', err);
            showActionError(err);
            set({ productRating: previous });
        }
    },

    productCollection: { count: 0, rows: [] },
    fetchProductCollection: async (data) => {
        set({ isLoadingProductCollection: true });
        try {
            const result = await productService.getAllProductStatus(data);
            set({ productCollection: result });
        } catch (err) {
            log.error('fetchProductCollection error --->: ', err);
        } finally {
            set({ isLoadingProductCollection: false });
        }
    },

    statusCounts: [],
    fetchStatusCounts: async () => {
        try {
            const result = await productService.getStatusCounts();
            set({ statusCounts: result });
        } catch (err) {
            log.error('fetchStatusCounts error --->: ', err);
        }
    },

    removeProductState: async (productId) => {
        const { productCollection } = get();
        const previousRows = productCollection.rows;
        const matchesBook = createBookMatcher(productId);
        const optimisticRows = previousRows.filter((row) => !matchesBook(row));

        set({
            productCollection: {
                count: Math.max(0, productCollection.count - (previousRows.length - optimisticRows.length)),
                rows: optimisticRows,
            },
        });

        try {
            await productService.removeStatusFromProduct(productId);
            const { updateCatalogue } = buildStatusUpdate(productId, null, (history) => history);
            set(updateCatalogue);
            get().fetchStatusCounts();
            return true;
        } catch (err) {
            log.error('removeProductState error --->: ', err);
            showActionError(err);
            set({ productCollection });
            return false;
        }
    },

    updateShelfStatus: async (productId, nextStatusId, activeStatusId = null) => {
        const { productCollection, statusCounts } = get();
        const current = productCollection.rows.find(createBookMatcher(productId));
        const change = prepareStatusChange(productId, nextStatusId, current?.productStateId ?? null);
        if (!change) return;

        set({
            productCollection: change.updatePage(productCollection, 'productStateId', activeStatusId),
            statusCounts: change.updateCounts(statusCounts),
        });
        try {
            await productService.addStatusOnProduct(change.request);
            set(change.updateCatalogue);
        } catch (err) {
            log.error('updateShelfStatus error --->: ', err);
            showActionError(err);
            set({ productCollection, statusCounts });
        }
    },

    addProductWithImage: async (data, fileData) => {
        set({ isLoadingProductAddition: true });
        try {
            const { fileId } = await fileService.sendFile({ deliverFile: fileData.file, src: fileData.name });
            await productService.createProduct({ ...data, filesId: [fileId] });
            return true;
        } catch (err) {
            log.error('addProductWithImage --->: ', err);
            showActionError(err);
            return false;
        } finally {
            set({ isLoadingProductAddition: false });
        }
    },
});

export default createProductSlicer;

// const onSubmitEditProduct = useCallback(async (data: any) => {
//     try {
//         const prod = await productService.editProduct(data._id, data);
//         // setBook(p => p?.rows.map(x => x.id === data.id ? prod : x));

//         // navigate(ROUT_NAMES.HOME);
//     } catch (err) {
//         console.log('onSubmitEditProduct --->: ', err);
//     }
// }, []);

// const onSubmitDeleteProduct = useCallback(async (id: string) => {
//     try {
//         await productService.deleteProduct(id);
//         // setBook(p => p.filter(prod => prod._id !== id));

//         // navigate(ROUT_NAMES.HOME);
//     } catch (err) {
//         console.log('onSubmitDeleteProduct --->: ', err);
//     }
// }, []);
