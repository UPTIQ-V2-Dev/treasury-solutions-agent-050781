import { TrendingUp, TrendingDown, Minus, DollarSign, ArrowUpDown, Percent, Hash } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import type { DashboardOverview } from '@/types/dashboard';
import { formatCurrency, formatPercentage } from '@/utils/metricsCalculations';

interface MetricsCardsProps {
    data: DashboardOverview;
    isLoading?: boolean;
}

export const MetricsCards = ({ data, isLoading }: MetricsCardsProps) => {
    const metrics = [
        {
            title: 'Current Balance',
            value: formatCurrency(data.metrics.totalBalance),
            icon: DollarSign,
            description: 'Current account balance'
        },
        {
            title: 'Monthly Inflow',
            value: formatCurrency(data.metrics.monthlyInflow),
            icon: TrendingUp,
            description: 'Total credits this month',
            trend: 'up' as const
        },
        {
            title: 'Monthly Outflow',
            value: formatCurrency(data.metrics.monthlyOutflow),
            icon: TrendingDown,
            description: 'Total debits this month',
            trend: 'down' as const
        },
        {
            title: 'Average Balance',
            value: formatCurrency(data.metrics.averageBalance),
            icon: ArrowUpDown,
            description: 'Average balance this period'
        },
        {
            title: 'Liquidity Ratio',
            value: formatPercentage(data.metrics.liquidityRatio * 100),
            icon: Percent,
            description: 'Balance to outflow ratio'
        },
        {
            title: 'Transactions',
            value: data.metrics.transactionCount.toLocaleString(),
            icon: Hash,
            description: 'Total transactions this period'
        }
    ];

    const getTrendIcon = (trend?: 'up' | 'down' | 'neutral') => {
        switch (trend) {
            case 'up':
                return <TrendingUp className='h-4 w-4 text-green-600' />;
            case 'down':
                return <TrendingDown className='h-4 w-4 text-red-600' />;
            default:
                return <Minus className='h-4 w-4 text-muted-foreground' />;
        }
    };

    if (isLoading) {
        return (
            <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4'>
                {Array.from({ length: 6 }).map((_, index) => (
                    <Card key={index}>
                        <CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
                            <div className='h-4 w-32 bg-muted rounded animate-pulse' />
                            <div className='h-4 w-4 bg-muted rounded animate-pulse' />
                        </CardHeader>
                        <CardContent>
                            <div className='h-8 w-24 bg-muted rounded animate-pulse mb-2' />
                            <div className='h-3 w-40 bg-muted rounded animate-pulse' />
                        </CardContent>
                    </Card>
                ))}
            </div>
        );
    }

    return (
        <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4'>
            {metrics.map((metric, index) => {
                const Icon = metric.icon;
                return (
                    <Card key={index}>
                        <CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
                            <CardTitle className='text-sm font-medium'>{metric.title}</CardTitle>
                            <div className='flex items-center gap-1'>
                                <Icon className='h-4 w-4 text-muted-foreground' />
                                {metric.trend && getTrendIcon(metric.trend)}
                            </div>
                        </CardHeader>
                        <CardContent>
                            <div className='text-2xl font-bold'>{metric.value}</div>
                            <p className='text-xs text-muted-foreground mt-1'>{metric.description}</p>
                        </CardContent>
                    </Card>
                );
            })}
        </div>
    );
};
