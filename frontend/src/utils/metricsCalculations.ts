import type { CashFlowData, LiquidityData, CategoryData } from '@/types/dashboard';
import type { Transaction } from '@/types/analysis';

export const calculateMetrics = (transactions: Transaction[], period: { startDate: string; endDate: string }) => {
    const totalInflow = transactions.filter(t => t.amount > 0).reduce((sum, t) => sum + t.amount, 0);

    const totalOutflow = transactions.filter(t => t.amount < 0).reduce((sum, t) => sum + Math.abs(t.amount), 0);

    const averageBalance =
        transactions.length > 0 ? transactions.reduce((sum, t) => sum + t.balanceAfter, 0) / transactions.length : 0;

    const currentBalance = transactions.length > 0 ? transactions[transactions.length - 1].balanceAfter : 0;

    const liquidityRatio = currentBalance / (totalOutflow || 1);

    return {
        totalBalance: currentBalance,
        monthlyInflow: totalInflow,
        monthlyOutflow: totalOutflow,
        averageBalance,
        liquidityRatio,
        transactionCount: transactions.length
    };
};

export const calculateCashFlow = (transactions: Transaction[]): CashFlowData[] => {
    const grouped = new Map<string, { inflow: number; outflow: number; balance: number }>();

    transactions.forEach(transaction => {
        const date = transaction.date;
        const current = grouped.get(date) || { inflow: 0, outflow: 0, balance: 0 };

        if (transaction.amount > 0) {
            current.inflow += transaction.amount;
        } else {
            current.outflow += Math.abs(transaction.amount);
        }
        current.balance = transaction.balanceAfter;

        grouped.set(date, current);
    });

    return Array.from(grouped.entries())
        .map(([date, data]) => ({
            date,
            inflow: data.inflow,
            outflow: data.outflow,
            netFlow: data.inflow - data.outflow,
            balance: data.balance
        }))
        .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
};

export const calculateLiquidity = (transactions: Transaction[]): LiquidityData[] => {
    const utilizations: LiquidityData[] = [];

    const sortedTransactions = [...transactions].sort(
        (a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()
    );

    sortedTransactions.forEach(transaction => {
        const utilization = Math.min(Math.max(transaction.balanceAfter / 300000, 0), 1); // Assuming max capacity of 300k

        utilizations.push({
            date: transaction.date,
            balance: transaction.balanceAfter,
            utilization
        });
    });

    return utilizations;
};

export const calculateCategoryBreakdown = (transactions: Transaction[]): CategoryData[] => {
    const categories = new Map<string, { amount: number; count: number }>();
    const totalAmount = transactions.reduce((sum, t) => sum + Math.abs(t.amount), 0);

    transactions.forEach(transaction => {
        const category = transaction.category;
        const current = categories.get(category) || { amount: 0, count: 0 };
        current.amount += Math.abs(transaction.amount);
        current.count += 1;
        categories.set(category, current);
    });

    const colors = ['#10b981', '#3b82f6', '#8b5cf6', '#f59e0b', '#ef4444', '#06b6d4', '#84cc16'];

    return Array.from(categories.entries())
        .map(([category, data], index) => ({
            category,
            amount: data.amount,
            percentage: (data.amount / totalAmount) * 100,
            transactionCount: data.count,
            color: colors[index % colors.length]
        }))
        .sort((a, b) => b.amount - a.amount);
};

export const formatCurrency = (amount: number): string => {
    return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD',
        minimumFractionDigits: 0,
        maximumFractionDigits: 0
    }).format(amount);
};

export const formatPercentage = (value: number): string => {
    return `${value.toFixed(1)}%`;
};

export const formatTrend = (
    current: number,
    previous: number
): { change: string; trend: 'up' | 'down' | 'neutral' } => {
    if (previous === 0) {
        return { change: '0%', trend: 'neutral' };
    }

    const percentage = ((current - previous) / previous) * 100;
    const trend = percentage > 0 ? 'up' : percentage < 0 ? 'down' : 'neutral';

    return {
        change: `${percentage > 0 ? '+' : ''}${percentage.toFixed(1)}%`,
        trend
    };
};
