import type { ICreateProductRequest, IGetProductResponse } from '~/services/ProductService.interface';

export interface IState {
    id: number;
    stateName: string;
    symbol: string;
}

export interface IAuthor {
    id: number;
    name: string;
}

export interface IProduct extends IGetProductResponse {
    statusId?: number | null;
}

export interface IProductRating {
    average: number;
    count: number;
    userRating: number;
}

export interface IStatusCount {
    statusId: number;
    count: number;
}

export interface IStatusHistoryEntry {
    statusId: number;
    createdAt: string;
}

export interface IProductWithState extends IProduct {
    productStateId: number;
    productStateStatus: boolean; // IsDelete
    email: string;
    userId: number;
}

export interface IProductEmailType extends IProduct {
    email: string;
    userId: number;
    userYear: number;
    userStatus: boolean;
    stateId: number;
}

export interface IFetchSearchParams {
    page: number;
    limit: number;
    searchContent: string;
    statusId?: number | null;
    append?: boolean;
}

export interface IFetchQueryParams extends IFetchSearchParams {
    type: number;
}

export interface IAddProductWithImage {
    data: Omit<ICreateProductRequest, 'filesId'>;
    fileDate: {
        file: File;
        name: string;
    };
}
