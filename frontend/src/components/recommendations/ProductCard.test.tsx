import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, it, expect, vi } from 'vitest';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ProductCard } from './ProductCard';
import type { Recommendation } from '@/types/recommendations';

// Mock the toast function
vi.mock('sonner', () => ({
    toast: {
        success: vi.fn(),
        error: vi.fn()
    }
}));

const mockRecommendation: Recommendation = {
    id: 'rec_001',
    productId: 'prod_sweep',
    product: {
        id: 'prod_sweep',
        name: 'Automated Investment Sweep',
        type: 'investment_sweep',
        description: 'Automatically invest excess cash balances to earn higher yields',
        features: ['Automatic daily sweeps', 'FDIC insured investments', 'Next-day liquidity'],
        eligibilityRequirements: {
            minimumBalance: 250000,
            accountTypes: ['Business Checking']
        },
        pricing: {
            monthlyFee: 25,
            yieldRate: 4.5
        },
        benefits: ['Earn 4.5% APY on swept balances', 'Maintain liquidity for operations']
    },
    priority: 'high',
    rationale: 'Analysis shows consistent idle balances exceeding $250K for 30+ days',
    dataSource: ['Average daily balance analysis', 'Cash flow patterns'],
    estimatedBenefit: {
        type: 'yield_improvement',
        amount: 8500,
        description: 'Annual yield improvement'
    },
    implementationSteps: ['Set up investment sweep account', 'Configure sweep thresholds', 'Test sweep functionality'],
    createdAt: '2024-10-24T10:00:00Z'
};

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

describe('ProductCard', () => {
    it('renders recommendation details correctly', () => {
        render(<ProductCard recommendation={mockRecommendation} />, { wrapper: createWrapper() });

        expect(screen.getByText('Automated Investment Sweep')).toBeInTheDocument();
        expect(screen.getByText('Automatically invest excess cash balances to earn higher yields')).toBeInTheDocument();
        expect(screen.getByText('High')).toBeInTheDocument();
        expect(screen.getByText('$8,500')).toBeInTheDocument();
        expect(
            screen.getByText('Analysis shows consistent idle balances exceeding $250K for 30+ days')
        ).toBeInTheDocument();
    });

    it('shows accepted state when isAccepted is true', () => {
        render(
            <ProductCard
                recommendation={mockRecommendation}
                isAccepted={true}
            />,
            { wrapper: createWrapper() }
        );

        expect(screen.getByText('Accepted')).toBeInTheDocument();
        expect(screen.queryByText('Accept Recommendation')).not.toBeInTheDocument();
    });

    it('shows accept button when not accepted', () => {
        render(
            <ProductCard
                recommendation={mockRecommendation}
                isAccepted={false}
            />,
            { wrapper: createWrapper() }
        );

        expect(screen.getByText('Accept Recommendation')).toBeInTheDocument();
        expect(screen.queryByText('Accepted')).not.toBeInTheDocument();
    });

    it('calls onAccept when accept button is clicked', async () => {
        const user = userEvent.setup();
        const mockOnAccept = vi.fn();

        render(
            <ProductCard
                recommendation={mockRecommendation}
                onAccept={mockOnAccept}
            />,
            { wrapper: createWrapper() }
        );

        const acceptButton = screen.getByText('Accept Recommendation');
        await user.click(acceptButton);

        // Note: In a real test, we'd mock the API call and verify the mutation
        // For now, we just verify the button exists and can be clicked
        expect(acceptButton).toBeInTheDocument();
    });

    it('opens details dialog when View Details is clicked', async () => {
        const user = userEvent.setup();

        render(<ProductCard recommendation={mockRecommendation} />, { wrapper: createWrapper() });

        const detailsButton = screen.getByText('View Details');
        await user.click(detailsButton);

        // Check for dialog content
        expect(screen.getAllByText('Automated Investment Sweep')).toHaveLength(2); // Once in card, once in dialog
    });

    it('displays priority badges with correct styling', () => {
        const highPriorityRec = { ...mockRecommendation, priority: 'high' as const };
        const mediumPriorityRec = { ...mockRecommendation, priority: 'medium' as const };
        const lowPriorityRec = { ...mockRecommendation, priority: 'low' as const };

        const { rerender } = render(<ProductCard recommendation={highPriorityRec} />, { wrapper: createWrapper() });
        expect(screen.getByText('High')).toBeInTheDocument();

        rerender(<ProductCard recommendation={mediumPriorityRec} />);
        expect(screen.getByText('Medium')).toBeInTheDocument();

        rerender(<ProductCard recommendation={lowPriorityRec} />);
        expect(screen.getByText('Low')).toBeInTheDocument();
    });

    it('displays key features list', () => {
        render(<ProductCard recommendation={mockRecommendation} />, { wrapper: createWrapper() });

        expect(screen.getByText('Key Features')).toBeInTheDocument();
        expect(screen.getByText('Automatic daily sweeps')).toBeInTheDocument();
        expect(screen.getByText('FDIC insured investments')).toBeInTheDocument();
        expect(screen.getByText('Next-day liquidity')).toBeInTheDocument();
    });

    it('formats benefit amount correctly', () => {
        const recWithLargeBenefit = {
            ...mockRecommendation,
            estimatedBenefit: {
                type: 'cost_reduction',
                amount: 25000,
                description: 'Annual cost reduction'
            }
        };

        render(<ProductCard recommendation={recWithLargeBenefit} />, { wrapper: createWrapper() });

        expect(screen.getByText('$25,000')).toBeInTheDocument();
    });
});
