import { useEffect, useState } from 'react';
import { FileText, CheckCircle, Loader2 } from 'lucide-react';
import { Progress } from '@/components/ui/progress';
import { Card, CardContent } from '@/components/ui/card';
import type { ProcessingState } from '@/types/analysis';

interface ProcessingLoaderProps {
    processingState: ProcessingState;
}

const processingSteps = [
    { id: 1, label: 'Uploading files', description: 'Securely receiving your files' },
    { id: 2, label: 'Extracting data', description: 'Reading transaction data from statements' },
    { id: 3, label: 'Categorizing transactions', description: 'Identifying transaction types and patterns' },
    { id: 4, label: 'Analyzing patterns', description: 'Calculating metrics and insights' },
    { id: 5, label: 'Generating insights', description: 'Preparing analysis results' }
];

export const ProcessingLoader = ({ processingState }: ProcessingLoaderProps) => {
    const [currentStepIndex, setCurrentStepIndex] = useState(0);

    useEffect(() => {
        const stepIndex = Math.floor((processingState.progress / 100) * processingSteps.length);
        setCurrentStepIndex(Math.min(stepIndex, processingSteps.length - 1));
    }, [processingState.progress]);

    const isCompleted = processingState.status === 'completed';
    const isFailed = processingState.status === 'failed';

    return (
        <div className='max-w-2xl mx-auto space-y-6'>
            {/* Header */}
            <div className='text-center space-y-2'>
                <div className='mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-primary/10'>
                    {isCompleted ? (
                        <CheckCircle className='h-8 w-8 text-green-500' />
                    ) : isFailed ? (
                        <FileText className='h-8 w-8 text-red-500' />
                    ) : (
                        <Loader2 className='h-8 w-8 animate-spin text-primary' />
                    )}
                </div>
                <h2 className='text-2xl font-bold'>
                    {isCompleted ? 'Analysis Complete!' : isFailed ? 'Processing Failed' : 'Analyzing Your Statements'}
                </h2>
                <p className='text-muted-foreground'>{processingState.currentStep}</p>
            </div>

            {/* Progress Bar */}
            {!isCompleted && !isFailed && (
                <Card>
                    <CardContent className='pt-6'>
                        <div className='space-y-3'>
                            <div className='flex justify-between text-sm'>
                                <span className='font-medium'>Progress</span>
                                <span>{processingState.progress}%</span>
                            </div>
                            <Progress
                                value={processingState.progress}
                                className='h-2'
                            />
                            {processingState.estimatedTimeRemaining && (
                                <p className='text-xs text-muted-foreground text-center'>
                                    Estimated time remaining: {processingState.estimatedTimeRemaining} seconds
                                </p>
                            )}
                        </div>
                    </CardContent>
                </Card>
            )}

            {/* Processing Steps */}
            <Card>
                <CardContent className='pt-6'>
                    <div className='space-y-4'>
                        {processingSteps.map((step, index) => {
                            const isActive = index === currentStepIndex && !isCompleted && !isFailed;
                            const isComplete = index < currentStepIndex || isCompleted;
                            // const isPending = index > currentStepIndex && !isCompleted && !isFailed;

                            return (
                                <div
                                    key={step.id}
                                    className='flex items-start gap-3'
                                >
                                    <div className='mt-1 flex h-6 w-6 items-center justify-center'>
                                        {isComplete ? (
                                            <div className='h-6 w-6 rounded-full bg-green-500 flex items-center justify-center'>
                                                <CheckCircle className='h-4 w-4 text-white' />
                                            </div>
                                        ) : isActive ? (
                                            <div className='h-6 w-6 rounded-full bg-primary flex items-center justify-center'>
                                                <Loader2 className='h-3 w-3 animate-spin text-white' />
                                            </div>
                                        ) : (
                                            <div className='h-6 w-6 rounded-full border-2 border-muted-foreground/30' />
                                        )}
                                    </div>
                                    <div className='flex-1 space-y-1'>
                                        <div
                                            className={`font-medium ${
                                                isComplete
                                                    ? 'text-green-600'
                                                    : isActive
                                                      ? 'text-primary'
                                                      : 'text-muted-foreground'
                                            }`}
                                        >
                                            {step.label}
                                            {isActive && (
                                                <span className='ml-2 text-sm font-normal'>(in progress...)</span>
                                            )}
                                        </div>
                                        <div className='text-sm text-muted-foreground'>{step.description}</div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </CardContent>
            </Card>

            {/* Error Message */}
            {isFailed && processingState.error && (
                <Card className='border-red-200 bg-red-50'>
                    <CardContent className='pt-6'>
                        <div className='text-sm text-red-700'>
                            <strong>Error:</strong> {processingState.error}
                        </div>
                    </CardContent>
                </Card>
            )}
        </div>
    );
};
