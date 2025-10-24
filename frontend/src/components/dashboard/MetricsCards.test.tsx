import { render, screen } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import { MetricsCards } from './MetricsCards';
import type { DashboardOverview } from '@/types/dashboard';

const mockDashboardData: DashboardOverview = {
    metrics: {
        totalBalance: 245000,
        monthlyInflow: 425000,
        monthlyOutflow: 198750,
        averageBalance: 225000,
        liquidityRatio: 0.85,
        transactionCount: 187
    },
    cashFlow: [],
    liquidity: [],
    categoryBreakdown: [],
    period: {
        startDate: '2024-09-20',
        endDate: '2024-10-20'
    }
};

describe('MetricsCards', () => {
    it('renders all metric cards with correct values', () => {
        render(<MetricsCards data={mockDashboardData} />);

        expect(screen.getByText('Current Balance')).toBeInTheDocument();
        expect(screen.getByText('$245,000')).toBeInTheDocument();

        expect(screen.getByText('Monthly Inflow')).toBeInTheDocument();
        expect(screen.getByText('$425,000')).toBeInTheDocument();

        expect(screen.getByText('Monthly Outflow')).toBeInTheDocument();
        expect(screen.getByText('$198,750')).toBeInTheDocument();

        expect(screen.getByText('Average Balance')).toBeInTheDocument();
        expect(screen.getByText('$225,000')).toBeInTheDocument();

        expect(screen.getByText('Liquidity Ratio')).toBeInTheDocument();
        expect(screen.getByText('85.0%')).toBeInTheDocument();

        expect(screen.getByText('Transactions')).toBeInTheDocument();
        expect(screen.getByText('187')).toBeInTheDocument();
    });

    it('shows loading state when isLoading is true', () => {
        render(
            <MetricsCards
                data={mockDashboardData}
                isLoading={true}
            />
        );

        const skeletons = screen.getAllByRole('generic');
        expect(skeletons.length).toBeGreaterThan(0);
    });

    it('renders metric descriptions correctly', () => {
        render(<MetricsCards data={mockDashboardData} />);

        expect(screen.getByText('Current account balance')).toBeInTheDocument();
        expect(screen.getByText('Total credits this month')).toBeInTheDocument();
        expect(screen.getByText('Total debits this month')).toBeInTheDocument();
        expect(screen.getByText('Average balance this period')).toBeInTheDocument();
        expect(screen.getByText('Balance to outflow ratio')).toBeInTheDocument();
        expect(screen.getByText('Total transactions this period')).toBeInTheDocument();
    });

    it('formats currency values correctly', () => {
        const mockDataWithLargeNumbers: DashboardOverview = {
            ...mockDashboardData,
            metrics: {
                ...mockDashboardData.metrics,
                totalBalance: 1234567,
                monthlyInflow: 9876543
            }
        };

        render(<MetricsCards data={mockDataWithLargeNumbers} />);

        expect(screen.getByText('$1,234,567')).toBeInTheDocument();
        expect(screen.getByText('$9,876,543')).toBeInTheDocument();
    });

    it('formats percentage values correctly', () => {
        const mockDataWithDifferentRatio: DashboardOverview = {
            ...mockDashboardData,
            metrics: {
                ...mockDashboardData.metrics,
                liquidityRatio: 1.234
            }
        };

        render(<MetricsCards data={mockDataWithDifferentRatio} />);

        expect(screen.getByText('123.4%')).toBeInTheDocument();
    });
});
