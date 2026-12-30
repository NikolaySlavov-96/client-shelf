interface IBookSpine {
    color: string;
    height: number;
}

const C_BROWN = 'var(--accent)';
const C_TAN = 'var(--accent-2)';
const C_SLATE = 'var(--spine-slate)';
const C_GREEN = 'var(--spine-green)';
const C_INDIGO = 'var(--spine-indigo)';
const C_ORANGE = 'var(--spine-orange)';
const C_STONE = 'var(--ink-3)';

export const NOT_FOUND_SPINES: readonly IBookSpine[] = [
    { color: C_BROWN, height: 70 },
    { color: C_TAN, height: 90 },
    { color: C_SLATE, height: 110 },
    { color: C_GREEN, height: 80 },
    { color: C_INDIGO, height: 100 },
    { color: C_ORANGE, height: 60 },
    { color: C_STONE, height: 95 },
];

export const BOOK_SPINES: readonly IBookSpine[] = [
    { color: C_BROWN, height: 92 },
    { color: C_TAN, height: 78 },
    { color: C_INDIGO, height: 100 },
    { color: C_GREEN, height: 84 },
    { color: C_ORANGE, height: 70 },
    { color: C_STONE, height: 88 },
];

export const COVER_GRADIENTS: readonly string[] = [
    'violet',
    'brown',
    'green',
    'slate',
    'blue',
    'maroon',
    'red',
    'grey',
    'umber',
    'navy',
];

export const getCoverGradient = (productId: number): string => COVER_GRADIENTS[productId % COVER_GRADIENTS.length];
