import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from 'recharts';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { formatCurrency, formatPercentage, formatLabel } from '@/utils/formatting';
import type { CategorySummary } from '@/types/analysis';

interface CategoryChartProps {
    categorySummary: CategorySummary[];
    title?: string;
}

const COLORS = [
    '#3b82f6', // blue
    '#8b5cf6', // purple
    '#ef4444', // red
    '#f97316', // orange
    '#22c55e', // green
    '#10b981', // emerald
    '#6b7280', // gray
    '#eab308', // yellow
    '#64748b' // slate
];

const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload[0]) {
        const data = payload[0].payload;
        return (
            <div className='bg-background border rounded-lg shadow-lg p-3'>
                <p className='font-medium'>{formatLabel(data.category)}</p>
                <p className='text-sm text-muted-foreground'>Amount: {formatCurrency(data.totalAmount)}</p>
                <p className='text-sm text-muted-foreground'>Percentage: {formatPercentage(data.percentage)}</p>
                <p className='text-sm text-muted-foreground'>Transactions: {data.transactionCount}</p>
            </div>
        );
    }
    return null;
};

const CustomLegend = (props: any) => {
    const { payload } = props;
    return (
        <div className='flex flex-wrap justify-center gap-4 mt-4'>
            {payload.map((entry: any, index: number) => (
                <div
                    key={index}
                    className='flex items-center gap-2'
                >
                    <div
                        className='w-3 h-3 rounded-full'
                        style={{ backgroundColor: entry.color }}
                    />
                    <span className='text-sm text-muted-foreground'>{formatLabel(entry.payload.category)}</span>
                </div>
            ))}
        </div>
    );
};

export const CategoryChart = ({ categorySummary, title = 'Transaction Categories' }: CategoryChartProps) => {
    // Sort by percentage for better visualization
    const sortedData = [...categorySummary].sort((a, b) => b.percentage - a.percentage);

    // Calculate totals
    const totalAmount = categorySummary.reduce((sum, cat) => sum + Math.abs(cat.totalAmount), 0);
    const totalTransactions = categorySummary.reduce((sum, cat) => sum + cat.transactionCount, 0);

    return (
        <Card>
            <CardHeader>
                <CardTitle className='flex items-center justify-between'>
                    {title}
                    <div className='text-sm font-normal text-muted-foreground'>{totalTransactions} transactions</div>
                </CardTitle>
                <CardDescription>
                    Breakdown of spending by category • Total: {formatCurrency(totalAmount)}
                </CardDescription>
            </CardHeader>
            <CardContent>
                <div className='space-y-4'>
                    {/* Pie Chart */}
                    <div className='h-80'>
                        <ResponsiveContainer
                            width='100%'
                            height='100%'
                        >
                            <PieChart>
                                <Pie
                                    data={sortedData.map(d => ({ ...d, value: d.percentage }))}
                                    cx='50%'
                                    cy='50%'
                                    innerRadius={60}
                                    outerRadius={120}
                                    paddingAngle={2}
                                    dataKey='value'
                                >
                                    {sortedData.map((_, index) => (
                                        <Cell
                                            key={`cell-${index}`}
                                            fill={COLORS[index % COLORS.length]}
                                        />
                                    ))}
                                </Pie>
                                <Tooltip content={<CustomTooltip />} />
                                <Legend content={<CustomLegend />} />
                            </PieChart>
                        </ResponsiveContainer>
                    </div>

                    {/* Category List */}
                    <div className='space-y-2'>
                        <h4 className='text-sm font-medium'>Category Breakdown</h4>
                        <div className='space-y-2'>
                            {sortedData.map((category, index) => (
                                <div
                                    key={category.category}
                                    className='flex items-center justify-between py-2 border-b border-border/50 last:border-0'
                                >
                                    <div className='flex items-center gap-3'>
                                        <div
                                            className='w-3 h-3 rounded-full flex-shrink-0'
                                            style={{ backgroundColor: COLORS[index % COLORS.length] }}
                                        />
                                        <div>
                                            <div className='text-sm font-medium'>{formatLabel(category.category)}</div>
                                            <div className='text-xs text-muted-foreground'>
                                                {category.transactionCount} transaction
                                                {category.transactionCount !== 1 ? 's' : ''}
                                            </div>
                                        </div>
                                    </div>
                                    <div className='text-right'>
                                        <div className='text-sm font-medium'>
                                            {formatCurrency(Math.abs(category.totalAmount))}
                                        </div>
                                        <div className='text-xs text-muted-foreground'>
                                            {formatPercentage(category.percentage)}
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </CardContent>
        </Card>
    );
};
