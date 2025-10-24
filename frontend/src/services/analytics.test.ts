import { describe, it, expect, vi, beforeEach } from 'vitest';
import { getDashboardOverview, getFilteredTransactions } from './analytics';

// Mock the api module
vi.mock('@/lib/api', () => ({
    api: {
        get: vi.fn()
    }
}));

vi.mock('@/data/mockData', () => ({
    mockTransactions: [
        {
            id: 'txn_001',
            date: '2024-10-20',
            description: 'PAYROLL DEPOSIT',
            amount: 45000.0,
            type: 'ach',
            category: 'payroll',
            counterparty: 'ABC Corp Payroll',
            balanceAfter: 245000.0,
            confidence: 0.95
        },
        {
            id: 'txn_002',
            date: '2024-10-19',
            description: 'ACH VENDOR PAYMENT',
            amount: -12500.0,
            type: 'ach',
            category: 'vendor_payments',
            counterparty: 'XYZ Supplies Inc',
            balanceAfter: 200000.0,
            confidence: 0.92
        }
    ]
}));

describe('Analytics Service', () => {
    beforeEach(() => {
        vi.clearAllMocks();
        vi.unstubAllEnvs();
    });

    describe('getDashboardOverview', () => {
        it('returns mock data when VITE_USE_MOCK_DATA is true', async () => {
            vi.stubEnv('VITE_USE_MOCK_DATA', 'true');

            const result = await getDashboardOverview('demo-client');

            expect(result).toEqual({
                metrics: {
                    totalBalance: 245000.0,
                    monthlyInflow: 425000.0,
                    monthlyOutflow: 198750.0,
                    averageBalance: 225000.0,
                    liquidityRatio: 0.85,
                    transactionCount: 187
                },
                cashFlow: expect.arrayContaining([
                    expect.objectContaining({
                        date: expect.any(String),
                        inflow: expect.any(Number),
                        outflow: expect.any(Number),
                        netFlow: expect.any(Number),
                        balance: expect.any(Number)
                    })
                ]),
                liquidity: expect.arrayContaining([
                    expect.objectContaining({
                        date: expect.any(String),
                        balance: expect.any(Number),
                        utilization: expect.any(Number)
                    })
                ]),
                categoryBreakdown: expect.arrayContaining([
                    expect.objectContaining({
                        category: expect.any(String),
                        amount: expect.any(Number),
                        percentage: expect.any(Number),
                        transactionCount: expect.any(Number)
                    })
                ]),
                period: {
                    startDate: '2024-09-20',
                    endDate: '2024-10-20'
                }
            });
        });

        it('calls API when VITE_USE_MOCK_DATA is false', async () => {
            vi.stubEnv('VITE_USE_MOCK_DATA', 'false');

            const mockResponse = {
                data: {
                    metrics: {
                        totalBalance: 100000,
                        monthlyInflow: 50000,
                        monthlyOutflow: 25000,
                        averageBalance: 75000,
                        liquidityRatio: 0.5,
                        transactionCount: 100
                    },
                    cashFlow: [],
                    liquidity: [],
                    categoryBreakdown: [],
                    period: { startDate: '2024-01-01', endDate: '2024-01-31' }
                }
            };

            const { api } = await import('@/lib/api');
            vi.mocked(api.get).mockResolvedValue(mockResponse);

            const result = await getDashboardOverview('test-client');

            expect(api.get).toHaveBeenCalledWith('/analytics/test-client/overview');
            expect(result).toEqual(mockResponse.data);
        });
    });

    describe('getFilteredTransactions', () => {
        it('returns filtered mock data when VITE_USE_MOCK_DATA is true', async () => {
            vi.stubEnv('VITE_USE_MOCK_DATA', 'true');

            const filters = {
                dateRange: { startDate: '2024-10-01', endDate: '2024-10-31' },
                minAmount: 10000,
                categories: ['payroll']
            };

            const result = await getFilteredTransactions('demo-client', filters);

            expect(Array.isArray(result)).toBe(true);
            // Should filter out transactions below minAmount
            result.forEach(transaction => {
                expect(Math.abs(transaction.amount)).toBeGreaterThanOrEqual(10000);
            });
        });

        it('calls API with correct query parameters when VITE_USE_MOCK_DATA is false', async () => {
            vi.stubEnv('VITE_USE_MOCK_DATA', 'false');

            const mockResponse = { data: [] };
            const { api } = await import('@/lib/api');
            vi.mocked(api.get).mockResolvedValue(mockResponse);

            const filters = {
                dateRange: { startDate: '2024-01-01', endDate: '2024-01-31' },
                minAmount: 1000,
                maxAmount: 5000,
                categories: ['payroll', 'utilities']
            };

            const result = await getFilteredTransactions('test-client', filters);

            expect(api.get).toHaveBeenCalledWith(expect.stringContaining('/analytics/test-client/transactions?'));

            const callUrl = vi.mocked(api.get).mock.calls[0][0] as string;
            expect(callUrl).toContain('startDate=2024-01-01');
            expect(callUrl).toContain('endDate=2024-01-31');
            expect(callUrl).toContain('minAmount=1000');
            expect(callUrl).toContain('maxAmount=5000');
            expect(callUrl).toContain('categories=payroll');
            expect(callUrl).toContain('categories=utilities');

            expect(result).toEqual(mockResponse.data);
        });

        it('handles empty filters correctly', async () => {
            vi.stubEnv('VITE_USE_MOCK_DATA', 'true');

            const filters = {
                dateRange: { startDate: '2024-10-01', endDate: '2024-10-31' }
            };

            const result = await getFilteredTransactions('demo-client', filters);

            expect(Array.isArray(result)).toBe(true);
            expect(result.length).toBeGreaterThan(0);
        });
    });

    describe('buildQueryParams', () => {
        it('builds query string correctly from parameters', async () => {
            const { buildQueryParams } = await import('./analytics');

            const params = {
                startDate: '2024-01-01',
                endDate: '2024-01-31',
                categories: ['payroll', 'utilities'],
                minAmount: 1000,
                maxAmount: 5000,
                emptyValue: '',
                nullValue: null,
                undefinedValue: undefined
            };

            const queryString = buildQueryParams(params);

            expect(queryString).toContain('startDate=2024-01-01');
            expect(queryString).toContain('endDate=2024-01-31');
            expect(queryString).toContain('categories=payroll');
            expect(queryString).toContain('categories=utilities');
            expect(queryString).toContain('minAmount=1000');
            expect(queryString).toContain('maxAmount=5000');

            // Should exclude empty, null, and undefined values
            expect(queryString).not.toContain('emptyValue');
            expect(queryString).not.toContain('nullValue');
            expect(queryString).not.toContain('undefinedValue');
        });

        it('handles array parameters correctly', async () => {
            const { buildQueryParams } = await import('./analytics');

            const params = {
                categories: ['payroll', 'vendor_payments', 'utilities']
            };

            const queryString = buildQueryParams(params);

            expect(queryString).toContain('categories=payroll');
            expect(queryString).toContain('categories=vendor_payments');
            expect(queryString).toContain('categories=utilities');
        });

        it('handles empty object', async () => {
            const { buildQueryParams } = await import('./analytics');

            const queryString = buildQueryParams({});
            expect(queryString).toBe('');
        });
    });
});
