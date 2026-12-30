import type {
    ICreateProductRequest,
    IGetAllProductByStateRequest,
    IGetAllProductByStateResponse,
    IGetProductResponse,
    IGetProductsRequest,
    IGetStatesResponse,
    ISearchProductByEmailResponse,
} from '~/services/ProductService.interface';

export type { IAuthor, IProductRating, IStatusCount, IStatusHistoryEntry } from '~/services/ProductService.interface';

export interface IState extends Omit<IGetStatesResponse, 'symbol'> {
    symbol: string;
}

export interface IProduct extends IGetProductResponse {
    statusId?: number | null;
}

export interface IProductWithState extends IProduct, Omit<IGetAllProductByStateResponse['rows'][number], 'bookImage'> {}

export interface IProductEmailType extends IProduct, Omit<ISearchProductByEmailResponse['rows'][number], 'bookImage'> {}

export interface IFetchSearchParams extends IGetProductsRequest {
    append?: boolean;
}

export interface IFetchQueryParams extends IFetchSearchParams, IGetAllProductByStateRequest {}

export interface IAddProductWithImage {
    data: Omit<ICreateProductRequest, 'filesId'>;
    fileDate: {
        file: File;
        name: string;
    };
}
