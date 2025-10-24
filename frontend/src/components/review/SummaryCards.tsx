import { TrendingUp, DollarSign, CheckCircle, FileText } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import type { Report } from '@/types/reports';
import { formatCurrency } from '@/utils/metricsCalculations';

interface SummaryCardsProps {
    report: Report;
    isLoading?: boolean;
}

export const SummaryCards = ({ report, isLoading }: SummaryCardsProps) => {
    if (isLoading) {
        return (
            <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4'>
                {Array.from({ length: 4 }).map((_, index) => (
                    <Card key={index}>
                        <CardHeader className='pb-2'>
                            <div className='h-4 w-32 bg-muted rounded animate-pulse' />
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

    const summaryMetrics = [
        {
            title: 'Total Value Identified',
            value: formatCurrency(report.summary.totalValue),
            icon: DollarSign,
            description: 'Annual savings potential',
            color: 'text-green-600'
        },
        {
            title: 'Key Findings',
            value: report.summary.keyFindings.length.toString(),
            icon: TrendingUp,
            description: 'Important insights discovered',
            color: 'text-blue-600'
        },
        {
            title: 'Recommendations',
            value: report.summary.recommendations.length.toString(),
            icon: CheckCircle,
            description: 'Treasury solutions suggested',
            color: 'text-purple-600'
        },
        {
            title: 'Report Sections',
            value: report.sections.length.toString(),
            icon: FileText,
            description: 'Detailed analysis sections',
            color: 'text-orange-600'
        }
    ];

    return (
        <div className='space-y-6'>
            <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4'>
                {summaryMetrics.map((metric, index) => {
                    const Icon = metric.icon;
                    return (
                        <Card key={index}>
                            <CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
                                <CardTitle className='text-sm font-medium'>{metric.title}</CardTitle>
                                <Icon className={`h-4 w-4 ${metric.color}`} />
                            </CardHeader>
                            <CardContent>
                                <div className={`text-2xl font-bold ${metric.color}`}>{metric.value}</div>
                                <p className='text-xs text-muted-foreground mt-1'>{metric.description}</p>
                            </CardContent>
                        </Card>
                    );
                })}
            </div>

            <div className='grid grid-cols-1 lg:grid-cols-2 gap-6'>
                <Card>
                    <CardHeader>
                        <CardTitle className='text-lg'>Key Findings</CardTitle>
                        <p className='text-sm text-muted-foreground'>
                            Important insights from your financial data analysis
                        </p>
                    </CardHeader>
                    <CardContent>
                        <ul className='space-y-3'>
                            {report.summary.keyFindings.map((finding, index) => (
                                <li
                                    key={index}
                                    className='flex items-start gap-3'
                                >
                                    <div className='w-6 h-6 rounded-full bg-blue-100 flex items-center justify-center flex-shrink-0 mt-0.5'>
                                        <span className='text-xs font-semibold text-blue-600'>{index + 1}</span>
                                    </div>
                                    <p className='text-sm leading-relaxed'>{finding}</p>
                                </li>
                            ))}
                        </ul>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle className='text-lg'>Recommended Solutions</CardTitle>
                        <p className='text-sm text-muted-foreground'>
                            Treasury products tailored to your business needs
                        </p>
                    </CardHeader>
                    <CardContent>
                        <ul className='space-y-3'>
                            {report.summary.recommendations.map((recommendation, index) => (
                                <li
                                    key={index}
                                    className='flex items-center gap-3'
                                >
                                    <CheckCircle className='h-4 w-4 text-green-500 flex-shrink-0' />
                                    <span className='text-sm'>{recommendation}</span>
                                </li>
                            ))}
                        </ul>
                    </CardContent>
                </Card>
            </div>

            {report.clientInfo && (
                <Card>
                    <CardHeader>
                        <CardTitle className='text-lg'>Client Information</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className='grid grid-cols-1 md:grid-cols-3 gap-4'>
                            <div>
                                <label className='text-sm font-medium text-muted-foreground'>Business Name</label>
                                <p className='text-sm font-semibold'>{report.clientInfo.name}</p>
                            </div>
                            <div>
                                <label className='text-sm font-medium text-muted-foreground'>Account Number</label>
                                <p className='text-sm font-semibold'>{report.clientInfo.accountNumber}</p>
                            </div>
                            <div>
                                <label className='text-sm font-medium text-muted-foreground'>Analysis Date</label>
                                <p className='text-sm font-semibold'>
                                    {new Date(report.generatedAt).toLocaleDateString('en-US', {
                                        year: 'numeric',
                                        month: 'long',
                                        day: 'numeric'
                                    })}
                                </p>
                            </div>
                        </div>
                    </CardContent>
                </Card>
            )}
        </div>
    );
};
