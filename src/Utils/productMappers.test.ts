import type { IProduct } from '~/Store/Slicers/ProductSlicer.interface';
import { EBookOrientation } from '~/Types/Components';

import { getBookCover, toShelfBook } from './productMappers';

const book: IProduct = {
    authors: [
        { id: 1, name: 'First' },
        { id: 2, name: 'Second' },
    ],
    authorsSeparator: ' & ',
    description: null,
    fileId: 0,
    fileSrc: 'Cover',
    fileUrl: '/cover.png',
    orientation: EBookOrientation.SPINE,
    pages: null,
    productId: 7,
    productStatus: true,
    productTitle: 'Volume',
    productType: '',
    publishedYear: null,
    statusId: null,
};

describe('Book presentation', () => {
    it('preserves zero file identifiers and formats multiple authors in the preview', () => {
        expect(getBookCover(book, true)).toMatchObject({
            isSpine: true,
            cover: { authorText: 'First & Second', fileUrl: book.fileUrl, variant: EBookOrientation.COVER },
        });
    });

    it('keeps the saved orientation without using an image whose identifier is missing', () => {
        const { cover } = getBookCover({ ...book, fileId: Number.NaN }, false);
        expect(cover.fileUrl).toBeUndefined();
        expect(cover.variant).toBe(EBookOrientation.SPINE);
    });

    it('picks the state of the owner for each shelf row without overwriting the source', () => {
        const row = { ...book, email: '', userId: 1 };
        expect(toShelfBook({ ...row, productStateId: 2, productStateStatus: false }).statusId).toBe(2);
        expect(toShelfBook({ ...row, stateId: 3, userStatus: true, userYear: 2000 }).statusId).toBe(3);
        expect(row.statusId).toBeNull();
    });
});
