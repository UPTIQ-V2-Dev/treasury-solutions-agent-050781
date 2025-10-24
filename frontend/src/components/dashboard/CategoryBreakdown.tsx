import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import type { CategoryData } from '@/types/dashboard';
import { formatCurrency, formatPercentage } from '@/utils/metricsCalculations';

interface CategoryBreakdownProps {
    data: CategoryData[];
    isLoading?: boolean;
}

export const CategoryBreakdown = ({ data, isLoading }: CategoryBreakdownProps) => {
    const formatTooltipValue = (value: number, name: unknown, props: any) => {
        const percentage = props.payload?.percentage || 0;
        return [
            `${formatCurrency(value)} (${formatPercentage(percentage)})`,
            String(name)
                .replace('_', ' ')
                .replace(/\b\w/g, (l: string) => l.toUpperCase())
        ];
    };

    const formatLabel = (category: string) => {
        return category.replace('_', ' ').replace(/\b\w/g, (l: string) => l.toUpperCase());
    };

    if (isLoading) {
        return (
            <Card>
                <CardHeader>
                    <CardTitle>Category Breakdown</CardTitle>
                </CardHeader>
                <CardContent>
                    <div className='h-80 bg-muted rounded animate-pulse' />
                </CardContent>
            </Card>
        );
    }

    return (
        <Card>
            <CardHeader>
                <CardTitle>Category Breakdown</CardTitle>
                <p className='text-sm text-muted-foreground'>Transaction distribution by category</p>
            </CardHeader>
            <CardContent>
                <div className='h-80'>
                    <ResponsiveContainer
                        width='100%'
                        height='100%'
                    >
                        <PieChart margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                            <Pie
                                data={data}
                                dataKey='amount'
                                nameKey='category'
                                cx='50%'
                                cy='50%'
                                innerRadius={60}
                                outerRadius={100}
                                paddingAngle={2}
                                label={({ category, percentage }: any) =>
                                    `${formatLabel(category)}: ${formatPercentage(percentage)}`
                                }
                                labelLine={false}
                            >
                                {data.map((entry, index) => (
                                    <Cell
                                        key={`cell-${index}`}
                                        fill={entry.color}
                                    />
                                ))}
                            </Pie>
                            <Tooltip
                                formatter={formatTooltipValue}
                                contentStyle={{
                                    backgroundColor: 'hsl(var(--card))',
                                    border: '1px solid hsl(var(--border))',
                                    borderRadius: '6px'
                                }}
                            />
                        </PieChart>
                    </ResponsiveContainer>
                </div>
                <div className='mt-4 grid grid-cols-1 sm:grid-cols-2 gap-4'>
                    {data.slice(0, 4).map((category, index) => (
                        <div
                            key={index}
                            className='flex items-center justify-between p-2 rounded-lg bg-muted/50'
                        >
                            <div className='flex items-center gap-2'>
                                <div
                                    className='w-3 h-3 rounded-full flex-shrink-0'
                                    style={{ backgroundColor: category.color }}
                                />
                                <span className='text-sm font-medium'>{formatLabel(category.category)}</span>
                            </div>
                            <div className='text-right'>
                                <div className='text-sm font-semibold'>{formatCurrency(category.amount)}</div>
                                <div className='text-xs text-muted-foreground'>
                                    {category.transactionCount} transactions
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </CardContent>
        </Card>
    );
};
