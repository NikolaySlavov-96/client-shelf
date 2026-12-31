import type { IProduct, IProductEmailType, IProductWithState } from '~/Store/Slicers/ProductSlicer.interface';
import { EBookOrientation } from '~/Types/Components';

import { formatAuthors } from './formatAuthors';

export const getBookCover = (book: IProduct, isPreviewOpen: boolean) => ({
    isSpine: book.orientation === EBookOrientation.SPINE,
    cover: {
        authorText: formatAuthors(book.authors, book.authorsSeparator),
        fileSrc: book.fileSrc,
        fileUrl: Number.isInteger(book.fileId) ? book.fileUrl : undefined,
        productId: book.productId,
        productTitle: book.productTitle,
        variant: isPreviewOpen ? EBookOrientation.COVER : book.orientation,
    },
});

export const toShelfBook = (book: IProductEmailType | IProductWithState): IProduct => ({
    ...book,
    statusId: 'productStateId' in book ? book.productStateId : book.stateId,
});
