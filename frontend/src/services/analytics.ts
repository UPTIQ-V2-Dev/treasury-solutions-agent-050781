import { api } from '@/lib/api';
import type { DashboardOverview, DashboardFilters } from '@/types/dashboard';
import type { Transaction } from '@/types/analysis';

export const buildQueryParams = (params: Record<string, any>): string => {
    const searchParams = new URLSearchParams();

    Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined && value !== null && value !== '') {
            if (Array.isArray(value)) {
                value.forEach(item => searchParams.append(key, String(item)));
            } else {
                searchParams.append(key, String(value));
            }
        }
    });

    return searchParams.toString();
};

export const getDashboardOverview = async (clientId: string): Promise<DashboardOverview> => {
    if (import.meta.env.VITE_USE_MOCK_DATA === 'true') {
        // Return mock dashboard data
        return {
            metrics: {
                totalBalance: 245000.0,
                monthlyInflow: 425000.0,
                monthlyOutflow: 198750.0,
                averageBalance: 225000.0,
                liquidityRatio: 0.85,
                transactionCount: 187
            },
            cashFlow: [
                { date: '2024-09-20', inflow: 15000, outflow: 8500, netFlow: 6500, balance: 201500 },
                { date: '2024-09-27', inflow: 25000, outflow: 12000, netFlow: 13000, balance: 214500 },
                { date: '2024-10-04', inflow: 45000, outflow: 18500, netFlow: 26500, balance: 241000 },
                { date: '2024-10-11', inflow: 32000, outflow: 15200, netFlow: 16800, balance: 257800 },
                { date: '2024-10-18', inflow: 28500, outflow: 11750, netFlow: 16750, balance: 274550 }
            ],
            liquidity: [
                { date: '2024-09-20', balance: 201500, utilization: 0.75 },
                { date: '2024-09-27', balance: 214500, utilization: 0.78 },
                { date: '2024-10-04', balance: 241000, utilization: 0.82 },
                { date: '2024-10-11', balance: 257800, utilization: 0.85 },
                { date: '2024-10-18', balance: 274550, utilization: 0.88 }
            ],
            categoryBreakdown: [
                { category: 'payroll', amount: 180000.0, percentage: 42.5, transactionCount: 4, color: '#10b981' },
                {
                    category: 'vendor_payments',
                    amount: 125000.0,
                    percentage: 29.5,
                    transactionCount: 15,
                    color: '#3b82f6'
                },
                {
                    category: 'merchant_deposits',
                    amount: 87500.0,
                    percentage: 20.6,
                    transactionCount: 25,
                    color: '#8b5cf6'
                },
                { category: 'utilities', amount: 18500.0, percentage: 4.4, transactionCount: 6, color: '#f59e0b' },
                { category: 'transfers', amount: 75000.0, percentage: 17.7, transactionCount: 3, color: '#ef4444' }
            ],
            period: {
                startDate: '2024-09-20',
                endDate: '2024-10-20'
            }
        };
    }

    const response = await api.get(`/analytics/${clientId}/overview`);
    return response.data;
};

export const getFilteredTransactions = async (clientId: string, filters: DashboardFilters): Promise<Transaction[]> => {
    if (import.meta.env.VITE_USE_MOCK_DATA === 'true') {
        const { mockTransactions } = await import('@/data/mockData');
        // Apply simple filtering logic for mock data
        let filtered = [...mockTransactions];

        if (filters.minAmount) {
            filtered = filtered.filter(t => Math.abs(t.amount) >= filters.minAmount!);
        }

        if (filters.maxAmount) {
            filtered = filtered.filter(t => Math.abs(t.amount) <= filters.maxAmount!);
        }

        if (filters.categories && filters.categories.length > 0) {
            filtered = filtered.filter(t => filters.categories!.includes(t.category));
        }

        return filtered;
    }

    const queryString = buildQueryParams({
        startDate: filters.dateRange.startDate,
        endDate: filters.dateRange.endDate,
        categories: filters.categories,
        minAmount: filters.minAmount,
        maxAmount: filters.maxAmount
    });

    const response = await api.get(`/analytics/${clientId}/transactions?${queryString}`);
    return response.data;
};
