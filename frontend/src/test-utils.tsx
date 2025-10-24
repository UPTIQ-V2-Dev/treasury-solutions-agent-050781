import { ReactElement } from 'react';
import { render, RenderOptions } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { BrowserRouter } from 'react-router-dom';
import { ThemeProvider } from 'next-themes';
import type { Transaction, CategorySummary } from '@/types/analysis';
import type { UploadedFile } from '@/types/upload';

// Custom render function with all providers
const AllTheProviders = ({ children }: { children: React.ReactNode }) => {
    const queryClient = new QueryClient({
        defaultOptions: {
            queries: {
                retry: false,
                gcTime: 0
            },
            mutations: {
                retry: false
            }
        }
    });

    return (
        <QueryClientProvider client={queryClient}>
            <ThemeProvider
                attribute='class'
                defaultTheme='system'
                enableSystem
                disableTransitionOnChange
            >
                <BrowserRouter>{children}</BrowserRouter>
            </ThemeProvider>
        </QueryClientProvider>
    );
};

export const renderWithProviders = (ui: ReactElement, options?: Omit<RenderOptions, 'wrapper'>) => {
    return render(ui, { wrapper: AllTheProviders, ...options });
};

// Mock data generators for tests
export const createMockTransaction = (overrides?: Partial<Transaction>): Transaction => ({
    id: `txn_${Date.now()}`,
    date: '2024-10-20',
    description: 'MOCK TRANSACTION',
    amount: 1000,
    type: 'ach',
    category: 'vendor_payments',
    counterparty: 'Mock Vendor',
    balanceAfter: 10000,
    confidence: 0.9,
    ...overrides
});

export const createMockTransactions = (count: number): Transaction[] => {
    return Array.from({ length: count }, (_, index) =>
        createMockTransaction({
            id: `txn_${index + 1}`,
            amount: Math.random() > 0.5 ? Math.random() * 1000 : -Math.random() * 1000,
            date: new Date(Date.now() - index * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
        })
    );
};

export const createMockUploadedFile = (overrides?: Partial<UploadedFile>): UploadedFile => ({
    id: `file_${Date.now()}`,
    name: 'test-statement.pdf',
    size: 1024 * 100, // 100KB
    type: 'application/pdf',
    lastModified: Date.now(),
    ...overrides
});

export const createMockCategorySummary = (): CategorySummary[] => [
    {
        category: 'payroll',
        transactionCount: 4,
        totalAmount: 180000.0,
        percentage: 42.5
    },
    {
        category: 'vendor_payments',
        transactionCount: 15,
        totalAmount: 125000.0,
        percentage: 29.5
    },
    {
        category: 'merchant_deposits',
        transactionCount: 25,
        totalAmount: 87500.0,
        percentage: 20.6
    }
];

// Re-export everything from React Testing Library
export * from '@testing-library/react';

// Override render method
export { renderWithProviders as render };
