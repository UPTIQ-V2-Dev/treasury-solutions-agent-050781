import { useQuery } from '@tanstack/react-query';
import { AlertCircle, FileText } from 'lucide-react';
import { SummaryCards } from '@/components/review/SummaryCards';
import { ReportExporter } from '@/components/review/ReportExporter';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { generateReport } from '@/services/reports';

export const ReviewPage = () => {
    const {
        data: report,
        isLoading,
        error
    } = useQuery({
        queryKey: ['report', 'demo-client'],
        queryFn: () => generateReport('demo-client')
    });

    if (error) {
        return (
            <div className='space-y-6'>
                <div>
                    <h1 className='text-2xl font-bold'>Review & Export</h1>
                    <p className='text-muted-foreground'>
                        Final review of analysis results with comprehensive reporting
                    </p>
                </div>

                <Alert variant='destructive'>
                    <AlertCircle className='h-4 w-4' />
                    <AlertDescription>Failed to generate report. Please try again later.</AlertDescription>
                </Alert>
            </div>
        );
    }

    return (
        <div className='space-y-6'>
            <div>
                <h1 className='text-2xl font-bold'>Review & Export</h1>
                <p className='text-muted-foreground'>Final review of analysis results with comprehensive reporting</p>
            </div>

            {report && (
                <Tabs
                    defaultValue='summary'
                    className='space-y-4'
                >
                    <TabsList>
                        <TabsTrigger value='summary'>Executive Summary</TabsTrigger>
                        <TabsTrigger value='detailed'>Detailed Sections</TabsTrigger>
                        <TabsTrigger value='export'>Export & Share</TabsTrigger>
                    </TabsList>

                    <TabsContent
                        value='summary'
                        className='space-y-4'
                    >
                        <SummaryCards
                            report={report}
                            isLoading={isLoading}
                        />
                    </TabsContent>

                    <TabsContent
                        value='detailed'
                        className='space-y-4'
                    >
                        <div className='grid grid-cols-1 gap-6'>
                            {report.sections.map((section, index) => (
                                <Card key={section.id}>
                                    <CardHeader>
                                        <div className='flex items-center justify-between'>
                                            <CardTitle className='flex items-center gap-2'>
                                                <Badge
                                                    variant='outline'
                                                    className='w-8 h-8 rounded-full p-0 flex items-center justify-center'
                                                >
                                                    {index + 1}
                                                </Badge>
                                                {section.title}
                                            </CardTitle>
                                            <FileText className='h-5 w-5 text-muted-foreground' />
                                        </div>
                                    </CardHeader>
                                    <CardContent>
                                        <div className='prose prose-sm max-w-none'>
                                            <p className='text-muted-foreground leading-relaxed'>{section.content}</p>
                                        </div>
                                        {section.charts && section.charts.length > 0 && (
                                            <div className='mt-4 pt-4 border-t'>
                                                <p className='text-sm font-medium mb-2'>Includes visualizations:</p>
                                                <div className='flex flex-wrap gap-2'>
                                                    {section.charts.map((chart, chartIndex) => (
                                                        <Badge
                                                            key={chartIndex}
                                                            variant='secondary'
                                                        >
                                                            {chart}
                                                        </Badge>
                                                    ))}
                                                </div>
                                            </div>
                                        )}
                                    </CardContent>
                                </Card>
                            ))}
                        </div>
                    </TabsContent>

                    <TabsContent value='export'>
                        <ReportExporter report={report} />
                    </TabsContent>
                </Tabs>
            )}

            {isLoading && !report && (
                <div className='space-y-6'>
                    <div className='h-8 w-48 bg-muted rounded animate-pulse' />
                    <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4'>
                        {Array.from({ length: 4 }).map((_, index) => (
                            <div
                                key={index}
                                className='h-32 bg-muted rounded animate-pulse'
                            />
                        ))}
                    </div>
                    <div className='h-64 bg-muted rounded animate-pulse' />
                </div>
            )}
        </div>
    );
};
