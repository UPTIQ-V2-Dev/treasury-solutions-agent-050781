import { ResponsiveContainer, ComposedChart, Bar, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend } from 'recharts';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import type { CashFlowData } from '@/types/dashboard';
import { formatCurrency } from '@/utils/metricsCalculations';

interface CashFlowChartProps {
    data: CashFlowData[];
    isLoading?: boolean;
}

export const CashFlowChart = ({ data, isLoading }: CashFlowChartProps) => {
    const formatTooltipValue = (value: number, name: string) => {
        return [formatCurrency(value), name];
    };

    const formatXAxisLabel = (value: string) => {
        return new Date(value).toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric'
        });
    };

    if (isLoading) {
        return (
            <Card>
                <CardHeader>
                    <CardTitle>Cash Flow Analysis</CardTitle>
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
                <CardTitle>Cash Flow Analysis</CardTitle>
                <p className='text-sm text-muted-foreground'>Daily cash inflows, outflows, and balance trends</p>
            </CardHeader>
            <CardContent>
                <div className='h-80'>
                    <ResponsiveContainer
                        width='100%'
                        height='100%'
                    >
                        <ComposedChart
                            data={data}
                            margin={{ top: 20, right: 30, left: 20, bottom: 5 }}
                        >
                            <CartesianGrid
                                strokeDasharray='3 3'
                                className='stroke-muted'
                            />
                            <XAxis
                                dataKey='date'
                                tickFormatter={formatXAxisLabel}
                                className='text-xs fill-muted-foreground'
                            />
                            <YAxis
                                tickFormatter={value => formatCurrency(value)}
                                className='text-xs fill-muted-foreground'
                            />
                            <Tooltip
                                formatter={formatTooltipValue}
                                labelFormatter={label => `Date: ${formatXAxisLabel(label)}`}
                                contentStyle={{
                                    backgroundColor: 'hsl(var(--card))',
                                    border: '1px solid hsl(var(--border))',
                                    borderRadius: '6px'
                                }}
                            />
                            <Legend />
                            <Bar
                                dataKey='inflow'
                                name='Inflow'
                                fill='hsl(var(--chart-1))'
                                opacity={0.8}
                            />
                            <Bar
                                dataKey='outflow'
                                name='Outflow'
                                fill='hsl(var(--chart-2))'
                                opacity={0.8}
                            />
                            <Line
                                type='monotone'
                                dataKey='balance'
                                name='Balance'
                                stroke='hsl(var(--chart-3))'
                                strokeWidth={2}
                                dot={{ r: 4 }}
                                activeDot={{ r: 6, stroke: 'hsl(var(--chart-3))', strokeWidth: 2 }}
                            />
                        </ComposedChart>
                    </ResponsiveContainer>
                </div>
            </CardContent>
        </Card>
    );
};
