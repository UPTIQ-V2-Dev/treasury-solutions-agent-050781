import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { AlertCircle } from 'lucide-react';
import { MetricsCards } from '@/components/dashboard/MetricsCards';
import { CashFlowChart } from '@/components/dashboard/CashFlowChart';
import { CategoryBreakdown } from '@/components/dashboard/CategoryBreakdown';
import { DateRangeSelector } from '@/components/dashboard/DateRangeSelector';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { getDashboardOverview } from '@/services/analytics';
import type { DateRange } from '@/types/dashboard';

export const DashboardPage = () => {
    const [dateRange, setDateRange] = useState<DateRange>({
        startDate: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], // 30 days ago
        endDate: new Date().toISOString().split('T')[0] // today
    });

    const {
        data: dashboardData,
        isLoading,
        error
    } = useQuery({
        queryKey: ['dashboard-overview', 'demo-client', dateRange],
        queryFn: () => getDashboardOverview('demo-client')
    });

    if (error) {
        return (
            <div className='space-y-6'>
                <div className='flex items-center justify-between'>
                    <div>
                        <h1 className='text-2xl font-bold'>Dashboard Overview</h1>
                        <p className='text-muted-foreground'>Comprehensive financial metrics and analysis</p>
                    </div>
                </div>

                <Alert variant='destructive'>
                    <AlertCircle className='h-4 w-4' />
                    <AlertDescription>Failed to load dashboard data. Please try again later.</AlertDescription>
                </Alert>
            </div>
        );
    }

    return (
        <div className='space-y-6'>
            <div className='flex items-center justify-between'>
                <div>
                    <h1 className='text-2xl font-bold'>Dashboard Overview</h1>
                    <p className='text-muted-foreground'>Comprehensive financial metrics and analysis</p>
                </div>
                <DateRangeSelector
                    value={dateRange}
                    onChange={setDateRange}
                />
            </div>

            {dashboardData && (
                <>
                    <MetricsCards
                        data={dashboardData}
                        isLoading={isLoading}
                    />

                    <div className='grid grid-cols-1 lg:grid-cols-2 gap-6'>
                        <div className='lg:col-span-2'>
                            <CashFlowChart
                                data={dashboardData.cashFlow}
                                isLoading={isLoading}
                            />
                        </div>
                        <CategoryBreakdown
                            data={dashboardData.categoryBreakdown}
                            isLoading={isLoading}
                        />
                    </div>
                </>
            )}

            {isLoading && !dashboardData && (
                <>
                    <MetricsCards
                        data={{} as any}
                        isLoading={true}
                    />
                    <div className='grid grid-cols-1 lg:grid-cols-2 gap-6'>
                        <div className='lg:col-span-2'>
                            <CashFlowChart
                                data={[]}
                                isLoading={true}
                            />
                        </div>
                        <CategoryBreakdown
                            data={[]}
                            isLoading={true}
                        />
                    </div>
                </>
            )}
        </div>
    );
};
