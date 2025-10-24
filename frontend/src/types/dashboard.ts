export type DateRange = {
    startDate: string;
    endDate: string;
};

export type MetricCard = {
    id: string;
    title: string;
    value: string;
    change?: string;
    trend?: 'up' | 'down' | 'neutral';
    description?: string;
};

export type CashFlowData = {
    date: string;
    inflow: number;
    outflow: number;
    netFlow: number;
    balance: number;
};

export type LiquidityData = {
    date: string;
    balance: number;
    utilization: number; // percentage
};

export type CategoryData = {
    category: string;
    amount: number;
    percentage: number;
    transactionCount: number;
    color?: string;
};

export type DashboardOverview = {
    metrics: {
        totalBalance: number;
        monthlyInflow: number;
        monthlyOutflow: number;
        averageBalance: number;
        liquidityRatio: number;
        transactionCount: number;
    };
    cashFlow: CashFlowData[];
    liquidity: LiquidityData[];
    categoryBreakdown: CategoryData[];
    period: DateRange;
};

export type DashboardFilters = {
    dateRange: DateRange;
    categories?: string[];
    minAmount?: number;
    maxAmount?: number;
};
