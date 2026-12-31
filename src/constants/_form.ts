export enum E_FORM_NAMES {
    CREATE_BOOK = 'createBook',
    LOGIN = 'login',
    REGISTER = 'register',
    SUPPORT_CHAT = 'supportChat',
}

export enum E_FORM_FIELDS {
    AUTHOR = 'author',
    EMAIL = 'email',
    GENRE = 'genre',
    MESSAGE = 'message',
    PASSWORD = 'password',
    PRODUCT_TITLE = 'productTitle',
    RE_PASSWORD = 'rePassword',
    YEAR = 'year',
}

const ENTER_KEY = 'Enter';

export const createEnterHandler = (onEnter: () => void) => (event: Pick<KeyboardEvent, 'key'>) => {
    if (event.key === ENTER_KEY) onEnter();
};
