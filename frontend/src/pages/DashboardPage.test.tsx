import { render, screen, waitFor } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { DashboardPage } from './DashboardPage';

// Mock the services
vi.mock('@/services/analytics', () => ({
    getDashboardOverview: vi.fn().mockResolvedValue({
        metrics: {
            totalBalance: 245000,
            monthlyInflow: 425000,
            monthlyOutflow: 198750,
            averageBalance: 225000,
            liquidityRatio: 0.85,
            transactionCount: 187
        },
        cashFlow: [{ date: '2024-09-20', inflow: 15000, outflow: 8500, netFlow: 6500, balance: 201500 }],
        liquidity: [{ date: '2024-09-20', balance: 201500, utilization: 0.75 }],
        categoryBreakdown: [
            { category: 'payroll', amount: 180000, percentage: 42.5, transactionCount: 4, color: '#10b981' }
        ],
        period: {
            startDate: '2024-09-20',
            endDate: '2024-10-20'
        }
    })
}));

// Mock recharts components to avoid canvas issues in tests
vi.mock('recharts', () => ({
    ResponsiveContainer: ({ children }: any) => <div data-testid='responsive-container'>{children}</div>,
    ComposedChart: ({ children }: any) => <div data-testid='composed-chart'>{children}</div>,
    PieChart: ({ children }: any) => <div data-testid='pie-chart'>{children}</div>,
    Bar: () => <div data-testid='bar' />,
    Line: () => <div data-testid='line' />,
    Pie: () => <div data-testid='pie' />,
    XAxis: () => <div data-testid='x-axis' />,
    YAxis: () => <div data-testid='y-axis' />,
    CartesianGrid: () => <div data-testid='cartesian-grid' />,
    Tooltip: () => <div data-testid='tooltip' />,
    Legend: () => <div data-testid='legend' />,
    Cell: () => <div data-testid='cell' />
}));

const createWrapper = () => {
    const queryClient = new QueryClient({
        defaultOptions: {
            queries: { retry: false },
            mutations: { retry: false }
        }
    });

    return ({ children }: { children: React.ReactNode }) => (
        <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
    );
};

describe('DashboardPage', () => {
    it('renders dashboard header correctly', () => {
        render(<DashboardPage />, { wrapper: createWrapper() });

        expect(screen.getByText('Dashboard Overview')).toBeInTheDocument();
        expect(screen.getByText('Comprehensive financial metrics and analysis')).toBeInTheDocument();
    });

    it('renders date range selector', () => {
        render(<DashboardPage />, { wrapper: createWrapper() });

        expect(screen.getByText('Quick select')).toBeInTheDocument();
        expect(screen.getByRole('button', { name: /pick a date range/i })).toBeInTheDocument();
    });

    it('shows loading state initially', () => {
        render(<DashboardPage />, { wrapper: createWrapper() });

        // Loading skeletons should be present
        const skeletons = screen.getAllByRole('generic');
        expect(skeletons.length).toBeGreaterThan(0);
    });

    it('renders dashboard data when loaded', async () => {
        render(<DashboardPage />, { wrapper: createWrapper() });

        await waitFor(() => {
            expect(screen.getByText('$245,000')).toBeInTheDocument();
            expect(screen.getByText('$425,000')).toBeInTheDocument();
            expect(screen.getByText('$198,750')).toBeInTheDocument();
        });

        // Check for chart containers
        expect(screen.getByTestId('responsive-container')).toBeInTheDocument();
    });

    it('shows charts when data is available', async () => {
        render(<DashboardPage />, { wrapper: createWrapper() });

        await waitFor(() => {
            expect(screen.getByText('Cash Flow Analysis')).toBeInTheDocument();
            expect(screen.getByText('Category Breakdown')).toBeInTheDocument();
        });
    });

    it('handles error state gracefully', async () => {
        const errorQueryClient = new QueryClient({
            defaultOptions: {
                queries: { retry: false },
                mutations: { retry: false }
            }
        });

        // Mock a failed query
        const analytics = await import('@/services/analytics');
        vi.mocked(analytics.getDashboardOverview).mockRejectedValueOnce(new Error('API Error'));

        const ErrorWrapper = ({ children }: { children: React.ReactNode }) => (
            <QueryClientProvider client={errorQueryClient}>{children}</QueryClientProvider>
        );

        render(<DashboardPage />, { wrapper: ErrorWrapper });

        await waitFor(() => {
            expect(screen.getByText('Failed to load dashboard data. Please try again later.')).toBeInTheDocument();
        });
    });

    it('renders metrics cards with proper labels', async () => {
        render(<DashboardPage />, { wrapper: createWrapper() });

        await waitFor(() => {
            expect(screen.getByText('Current Balance')).toBeInTheDocument();
            expect(screen.getByText('Monthly Inflow')).toBeInTheDocument();
            expect(screen.getByText('Monthly Outflow')).toBeInTheDocument();
            expect(screen.getByText('Average Balance')).toBeInTheDocument();
            expect(screen.getByText('Liquidity Ratio')).toBeInTheDocument();
            expect(screen.getByText('Transactions')).toBeInTheDocument();
        });
    });
});
