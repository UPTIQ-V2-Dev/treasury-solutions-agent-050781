import '@testing-library/jest-dom';
import { cleanup } from '@testing-library/react';
import { afterEach, beforeAll, afterAll } from 'vitest';
import { server } from '@/mocks/server';

// MSW server setup for all tests
beforeAll(() => {
    server.listen({ onUnhandledRequest: 'error' });
});

afterEach(() => {
    cleanup();
    server.resetHandlers();
});

afterAll(() => {
    server.close();
});

// Mock environment variable
Object.defineProperty(import.meta, 'env', {
    value: {
        VITE_USE_MOCK_DATA: 'true'
    },
    writable: false
});

// Mock IntersectionObserver for chart components
global.IntersectionObserver = class IntersectionObserver {
    constructor() {}
    disconnect() {}
    observe() {}
    unobserve() {}
} as any;
