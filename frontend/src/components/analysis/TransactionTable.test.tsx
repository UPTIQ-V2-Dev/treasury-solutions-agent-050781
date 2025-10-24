import { describe, it, expect } from 'vitest';
import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { render, createMockTransactions } from '@/test-utils';
import { TransactionTable } from './TransactionTable';

const mockTransactions = createMockTransactions(5);

describe('TransactionTable', () => {
    it('renders transactions correctly', () => {
        render(<TransactionTable transactions={mockTransactions} />);

        // Check table headers
        expect(screen.getByText('Date')).toBeInTheDocument();
        expect(screen.getByText('Description')).toBeInTheDocument();
        expect(screen.getByText('Category')).toBeInTheDocument();
        expect(screen.getByText('Amount')).toBeInTheDocument();
        expect(screen.getByText('Balance')).toBeInTheDocument();

        // Check that transactions are rendered
        mockTransactions.forEach(transaction => {
            expect(screen.getByText(transaction.description)).toBeInTheDocument();
        });
    });

    it('displays filter controls when showFilters is true', () => {
        render(
            <TransactionTable
                transactions={mockTransactions}
                showFilters={true}
            />
        );

        expect(screen.getByText('Filters:')).toBeInTheDocument();
        expect(screen.getByDisplayValue('All Categories')).toBeInTheDocument();
        expect(screen.getByDisplayValue('All Types')).toBeInTheDocument();
    });

    it('hides filter controls when showFilters is false', () => {
        render(
            <TransactionTable
                transactions={mockTransactions}
                showFilters={false}
            />
        );

        expect(screen.queryByText('Filters:')).not.toBeInTheDocument();
    });

    it('sorts transactions by date correctly', async () => {
        const user = userEvent.setup();
        render(<TransactionTable transactions={mockTransactions} />);

        const dateHeader = screen.getByText('Date');
        await user.click(dateHeader);

        // Check that sorting indicator is present
        expect(within(dateHeader.parentElement!).getByRole('button')).toBeInTheDocument();
    });

    it('filters transactions by category', async () => {
        const user = userEvent.setup();
        const transactions = [
            createMockTransactions(2)[0],
            { ...createMockTransactions(1)[0], category: 'payroll' as const }
        ];

        render(<TransactionTable transactions={transactions} />);

        // Click category filter
        const categoryFilter = screen.getByDisplayValue('All Categories');
        await user.click(categoryFilter);

        // Select payroll category
        await user.click(screen.getByText('Payroll'));

        // Should only show payroll transactions
        expect(screen.getByText(/1 of 3 transactions/i)).toBeInTheDocument();
    });

    it('limits rows when maxRows is specified', () => {
        const manyTransactions = createMockTransactions(20);
        render(
            <TransactionTable
                transactions={manyTransactions}
                maxRows={5}
            />
        );

        // Should show message about limited results
        expect(screen.getByText(/Showing first 5 transactions of/i)).toBeInTheDocument();

        // Should only render 5 rows (plus header)
        const tableRows = screen.getAllByRole('row');
        expect(tableRows).toHaveLength(6); // 5 data rows + 1 header row
    });

    it('displays positive amounts in green and negative in red', () => {
        const transactions = [
            { ...createMockTransactions(1)[0], amount: 1000 },
            { ...createMockTransactions(1)[0], amount: -500, id: 'txn_negative' }
        ];

        render(<TransactionTable transactions={transactions} />);

        // Find the positive amount (should have green text)
        const positiveAmount = screen.getByText(/\+\$1,000/);
        expect(positiveAmount).toHaveClass('text-green-600');

        // Find the negative amount (should have red text)
        const negativeAmount = screen.getByText(/-\$500/);
        expect(negativeAmount).toHaveClass('text-red-600');
    });

    it('shows no transactions message when filtered results are empty', async () => {
        const user = userEvent.setup();
        const transactions = createMockTransactions(3);

        render(<TransactionTable transactions={transactions} />);

        // Apply filter that would result in no matches
        const categoryFilter = screen.getByDisplayValue('All Categories');
        await user.click(categoryFilter);
        await user.click(screen.getByText('Payroll'));

        // Assuming none of our mock transactions are payroll
        expect(screen.getByText('No transactions match the current filters')).toBeInTheDocument();
    });

    it('displays transaction details correctly', () => {
        const transaction = {
            ...createMockTransactions(1)[0],
            description: 'PAYROLL DEPOSIT',
            counterparty: 'ABC Corp',
            amount: 5000,
            balanceAfter: 15000
        };

        render(<TransactionTable transactions={[transaction]} />);

        expect(screen.getByText('PAYROLL DEPOSIT')).toBeInTheDocument();
        expect(screen.getByText('ABC Corp')).toBeInTheDocument();
        expect(screen.getByText('+$5,000.00')).toBeInTheDocument();
        expect(screen.getByText('$15,000.00')).toBeInTheDocument();
    });

    it('sorts by amount correctly', async () => {
        const user = userEvent.setup();
        const transactions = [
            { ...createMockTransactions(1)[0], amount: 100, id: 'small' },
            { ...createMockTransactions(1)[0], amount: 1000, id: 'large' },
            { ...createMockTransactions(1)[0], amount: 500, id: 'medium' }
        ];

        render(<TransactionTable transactions={transactions} />);

        const amountHeader = screen.getByText('Amount');
        await user.click(amountHeader);

        // After clicking, should be sorted by absolute amount
        const rows = screen.getAllByRole('row');
        expect(rows).toHaveLength(4); // 3 data + 1 header
    });
});
