import { ALL_STATUS_ID, getActiveStatusId } from './statusMap';

describe('Active shelf status', () => {
    it.each([null, '', '0', '-1', '1.2', 'invalid'])('uses All for %p', (statusParam) => {
        expect(getActiveStatusId(statusParam)).toBe(ALL_STATUS_ID);
    });

    it('preserves a positive integer from the shelf URL', () => {
        expect(getActiveStatusId('17')).toBe(17);
    });
});
