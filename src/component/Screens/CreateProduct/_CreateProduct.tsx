import { type ChangeEvent, type FormEvent, memo, useCallback, useEffect, useState } from 'react';

import { BookCover, Button, FormField, List } from '~/component/atoms';

import { ChipsInput, LayoutIcon } from '~/component/molecules';

import { TEXTS } from '~/constants';

import { cx } from '~/Utils';

import { useStoreZ } from '~/hooks';
import { InformationToast } from '~/Toasts';
import { EBookOrientation, type IListProps } from '~/Types/Components';
import { ESwalIcon } from '~/Types/Swal';

import {
    AUTHORS_SEPARATOR_OPTIONS,
    CREATE_PRODUCT_FIELDS,
    CREATE_PRODUCT_INITIAL_VALUES,
    type ICreateProductValues,
    type TCreateProductFieldConfig,
} from './_CreateProduct.config';
import styles from './_CreateProduct.module.css';

const separatorOptions = AUTHORS_SEPARATOR_OPTIONS.map(({ label, value }) => (
    <option key={value} value={value}>
        {label}
    </option>
));

const CreateProduct = () => {
    const { addProductWithImage, isLoadingProductAddition } = useStoreZ();

    const [values, setValues] = useState<ICreateProductValues>(CREATE_PRODUCT_INITIAL_VALUES);
    const [file, setFile] = useState<File | undefined>(undefined);
    const [fileUrl, setFileUrl] = useState<string>();

    useEffect(() => {
        if (!file) return;
        const reader = new FileReader();
        reader.onload = () => {
            if (typeof reader.result === 'string') setFileUrl(reader.result);
        };
        reader.readAsDataURL(file);
        return () => reader.abort();
    }, [file]);

    const handleTextChange = useCallback((event: ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value } = event.currentTarget;
        setValues((prev) => ({ ...prev, [name]: value }));
    }, []);

    const handleAuthorsChange = useCallback((next: string[]) => {
        setValues((prev) => ({ ...prev, authors: next }));
    }, []);

    const handleOrientationChange = useCallback((orientation: EBookOrientation) => {
        setValues((prev) => ({ ...prev, orientation }));
    }, []);

    const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
        const selected = event.currentTarget.files?.[0];
        if (selected === file) return;
        setFileUrl(undefined);
        setFile(selected);
    };

    const handleSubmit = useCallback(
        async (e: FormEvent) => {
            e.preventDefault();
            if (!file) return;
            const { fileName, ...book } = values;
            const created = await addProductWithImage(book, { file, name: fileName });
            if (created) InformationToast({ title: TEXTS.TOAST_IMAGE_SUCCESS, typeIcon: ESwalIcon.SUCCESS });
        },
        [values, file, addProductWithImage],
    );

    const fields: IListProps<TCreateProductFieldConfig> = {
        data: CREATE_PRODUCT_FIELDS,
        keyExtractor: (field) => field.id,
        renderItem: ({ item: field }) => {
            const { id, label } = field;
            if (field.kind === 'text') {
                return (
                    <FormField
                        id={id}
                        label={label}
                        name={field.key}
                        onChange={handleTextChange}
                        placeholder={field.placeholder}
                        required={field.required}
                        type="text"
                        value={values[field.key]}
                    />
                );
            }

            return (
                <FormField id={id} label={label}>
                    {field.kind === 'chips' ? (
                        <ChipsInput
                            ariaLabel={label}
                            id={id}
                            onChange={handleAuthorsChange}
                            placeholder={field.placeholder}
                            values={values.authors}
                        />
                    ) : field.kind === 'select' ? (
                        <select id={id} name={field.key} onChange={handleTextChange} value={values[field.key]}>
                            {separatorOptions}
                        </select>
                    ) : (
                        <input accept={field.accept} id={id} onChange={handleFileChange} type="file" />
                    )}
                </FormField>
            );
        },
        style: 'flex-col',
    };
    const isSpine = values.orientation === EBookOrientation.SPINE;
    const isDisabled = values.authors.length === 0 || !values.productTitle || !file;

    return (
        <section className={styles.wrap}>
            <header className={styles.header}>
                <h1 className={styles.header__title}>{TEXTS.CREATE_TITLE}</h1>
            </header>

            <div className={cx('flex-wrap', styles.layout)}>
                <div className={cx('flex-center', styles.preview)}>
                    <BookCover
                        authorText={values.authors.join(values.authorsSeparator)}
                        className={isSpine ? styles.preview__spine : styles.preview__cover}
                        fileUrl={fileUrl}
                        productTitle={values.productTitle}
                        variant={values.orientation}
                    />
                </div>
                <form
                    className={cx('flex-col flex-1 gap-4 bg-white border-default rounded-lg', styles.card)}
                    noValidate
                    onSubmit={handleSubmit}
                >
                    <LayoutIcon onChange={handleOrientationChange} orientation={values.orientation} />
                    <List {...fields} />
                    <Button
                        isDisabled={isDisabled}
                        isLoading={isLoadingProductAddition}
                        label={TEXTS.CREATE_BTN}
                        size="full"
                        type="submit"
                        variant="primary"
                    />
                </form>
            </div>
        </section>
    );
};

export default memo(CreateProduct);
