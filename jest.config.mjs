export default {
    moduleNameMapper: {
        '\\.css$': 'identity-obj-proxy',
        '^~/(.*)$': '<rootDir>/src/$1',
    },
    setupFilesAfterEnv: ['<rootDir>/src/setupTests.js'],
    testEnvironment: 'jsdom',
    transform: {
        '^.+\\.[jt]sx?$': [
            'ts-jest',
            {
                astTransformers: {
                    before: [
                        {
                            path: 'ts-jest-mock-import-meta',
                            options: { metaObjectReplacement: { env: {} } },
                        },
                    ],
                },
                tsconfig: { allowJs: true, module: 'CommonJS', moduleResolution: 'node' },
            },
        ],
    },
};
