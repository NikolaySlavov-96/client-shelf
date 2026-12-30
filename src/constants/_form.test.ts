import { createEnterHandler } from './_form';

describe('Form keyboard actions', () => {
    it('triggers the assigned action only on Enter', () => {
        const submit = jest.fn();
        const handleKeyDown = createEnterHandler(submit);

        handleKeyDown({ key: 'Tab' });
        expect(submit).not.toHaveBeenCalled();

        handleKeyDown({ key: 'Enter' });
        expect(submit).toHaveBeenCalledTimes(1);
    });
});
