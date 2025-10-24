import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { ArrowRight, FileText, TrendingUp, DollarSign } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { ProcessingLoader } from '@/components/analysis/ProcessingLoader';
import { TransactionTable } from '@/components/analysis/TransactionTable';
import { CategoryChart } from '@/components/analysis/CategoryChart';
import { statementService } from '@/services/statements';
import { formatCurrency, formatDate } from '@/utils/formatting';

export const AnalysisPage = () => {
    const navigate = useNavigate();
    const [statementId, setStatementId] = useState<string>('');

    useEffect(() => {
        const storedStatementId = sessionStorage.getItem('statementId');
        if (storedStatementId) {
            setStatementId(storedStatementId);
        } else {
            // Redirect back to upload if no statement ID
            navigate('/');
        }
    }, [navigate]);

    const {
        data: analysisData,
        isLoading,
        error,
        refetch
    } = useQuery({
        queryKey: ['statement-analysis', statementId],
        queryFn: () => statementService.getProcessingStatus(statementId),
        enabled: !!statementId,
        refetchInterval: 2000
    });

    const { data: previewData } = useQuery({
        queryKey: ['analysis-preview', statementId],
        queryFn: () => statementService.getAnalysisPreview(statementId),
        enabled: !!statementId && analysisData?.processingState?.status === 'completed'
    });

    if (isLoading && !analysisData) {
        return (
            <div className='max-w-2xl mx-auto'>
                <ProcessingLoader
                    processingState={{
                        status: 'processing',
                        progress: 10,
                        currentStep: 'Initializing analysis...'
                    }}
                />
            </div>
        );
    }

    if (error) {
        return (
            <div className='max-w-2xl mx-auto'>
                <Alert variant='destructive'>
                    <AlertDescription>
                        Failed to load analysis data. Please try again or upload new statements.
                        <div className='mt-3 flex gap-2'>
                            <Button
                                variant='outline'
                                size='sm'
                                onClick={() => refetch()}
                            >
                                Retry
                            </Button>
                            <Button
                                variant='outline'
                                size='sm'
                                onClick={() => navigate('/')}
                            >
                                Start Over
                            </Button>
                        </div>
                    </AlertDescription>
                </Alert>
            </div>
        );
    }

    if (!analysisData) {
        return (
            <div className='max-w-2xl mx-auto text-center'>
                <p className='text-muted-foreground'>No analysis data available</p>
            </div>
        );
    }

    const { processingState } = analysisData;
    const isProcessing = processingState.status === 'processing' || processingState.status === 'pending';
    const isCompleted = processingState.status === 'completed';
    const isFailed = processingState.status === 'failed';

    const handleProceedToDashboard = () => {
        navigate('/dashboard');
    };

    if (isProcessing || isFailed) {
        return <ProcessingLoader processingState={processingState} />;
    }

    if (!isCompleted || !previewData) {
        return (
            <div className='max-w-2xl mx-auto'>
                <ProcessingLoader processingState={processingState} />
            </div>
        );
    }

    return (
        <div className='max-w-6xl mx-auto space-y-6'>
            {/* Header */}
            <div className='text-center space-y-2'>
                <h1 className='text-3xl font-bold'>Statement Analysis Complete</h1>
                <p className='text-lg text-muted-foreground'>
                    Analysis of {analysisData.accountNumber} • {formatDate(analysisData.statementPeriod.startDate)} -{' '}
                    {formatDate(analysisData.statementPeriod.endDate)}
                </p>
            </div>

            {/* Summary Cards */}
            <div className='grid gap-4 md:grid-cols-3'>
                <Card>
                    <CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
                        <CardTitle className='text-sm font-medium'>Total Transactions</CardTitle>
                        <FileText className='h-4 w-4 text-muted-foreground' />
                    </CardHeader>
                    <CardContent>
                        <div className='text-2xl font-bold'>{previewData.totalTransactions}</div>
                        <p className='text-xs text-muted-foreground'>
                            Over{' '}
                            {Math.ceil(
                                (new Date(previewData.dateRange.endDate).getTime() -
                                    new Date(previewData.dateRange.startDate).getTime()) /
                                    (1000 * 60 * 60 * 24)
                            )}{' '}
                            days
                        </p>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
                        <CardTitle className='text-sm font-medium'>Total Credits</CardTitle>
                        <TrendingUp className='h-4 w-4 text-green-500' />
                    </CardHeader>
                    <CardContent>
                        <div className='text-2xl font-bold text-green-600'>
                            {formatCurrency(analysisData.totalCredits)}
                        </div>
                        <p className='text-xs text-muted-foreground'>Money coming in</p>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
                        <CardTitle className='text-sm font-medium'>Total Debits</CardTitle>
                        <DollarSign className='h-4 w-4 text-red-500' />
                    </CardHeader>
                    <CardContent>
                        <div className='text-2xl font-bold text-red-600'>
                            {formatCurrency(Math.abs(analysisData.totalDebits))}
                        </div>
                        <p className='text-xs text-muted-foreground'>Money going out</p>
                    </CardContent>
                </Card>
            </div>

            {/* Content Grid */}
            <div className='grid gap-6 lg:grid-cols-2'>
                {/* Category Analysis */}
                <div className='space-y-4'>
                    <CategoryChart categorySummary={previewData.categorySummary} />
                </div>

                {/* Recent Transactions Preview */}
                <Card>
                    <CardHeader>
                        <CardTitle>Recent Transactions</CardTitle>
                        <CardDescription>Latest transactions from your statement</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <TransactionTable
                            transactions={previewData.topTransactions}
                            showFilters={false}
                            maxRows={10}
                        />
                    </CardContent>
                </Card>
            </div>

            {/* Account Summary */}
            <Card>
                <CardHeader>
                    <CardTitle>Account Summary</CardTitle>
                    <CardDescription>Key metrics from your {analysisData.accountType} account</CardDescription>
                </CardHeader>
                <CardContent>
                    <div className='grid gap-4 md:grid-cols-4'>
                        <div className='space-y-1'>
                            <p className='text-sm font-medium text-muted-foreground'>Account</p>
                            <p className='text-lg font-semibold'>{analysisData.accountNumber}</p>
                        </div>
                        <div className='space-y-1'>
                            <p className='text-sm font-medium text-muted-foreground'>Account Type</p>
                            <p className='text-lg font-semibold'>{analysisData.accountType}</p>
                        </div>
                        <div className='space-y-1'>
                            <p className='text-sm font-medium text-muted-foreground'>Average Balance</p>
                            <p className='text-lg font-semibold'>{formatCurrency(analysisData.averageBalance)}</p>
                        </div>
                        <div className='space-y-1'>
                            <p className='text-sm font-medium text-muted-foreground'>Net Cash Flow</p>
                            <p
                                className={`text-lg font-semibold ${
                                    analysisData.totalCredits + analysisData.totalDebits >= 0
                                        ? 'text-green-600'
                                        : 'text-red-600'
                                }`}
                            >
                                {formatCurrency(analysisData.totalCredits + analysisData.totalDebits)}
                            </p>
                        </div>
                    </div>
                </CardContent>
            </Card>

            {/* Action Buttons */}
            <div className='flex justify-between items-center'>
                <Button
                    variant='outline'
                    onClick={() => navigate('/')}
                >
                    Upload New Statements
                </Button>

                <Button
                    onClick={handleProceedToDashboard}
                    className='min-w-[160px]'
                >
                    View Full Dashboard
                    <ArrowRight className='ml-2 h-4 w-4' />
                </Button>
            </div>
        </div>
    );
};
