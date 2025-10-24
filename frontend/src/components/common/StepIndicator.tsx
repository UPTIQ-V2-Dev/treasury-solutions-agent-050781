import { Check, Circle } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { StepIndicatorProps } from '@/types/navigation';

export const StepIndicator = ({ steps, currentStep }: StepIndicatorProps) => {
    return (
        <nav className='flex items-center justify-center py-6'>
            <ol className='flex items-center gap-2 text-sm text-muted-foreground sm:gap-4'>
                {steps.map((step, index) => (
                    <li
                        key={step.id}
                        className='flex items-center gap-2 sm:gap-4'
                    >
                        <div className='flex items-center gap-2'>
                            <div
                                className={cn(
                                    'flex h-8 w-8 items-center justify-center rounded-full border-2 text-xs font-medium',
                                    {
                                        'border-primary bg-primary text-primary-foreground': step.isComplete,
                                        'border-primary bg-background text-primary': step.isActive,
                                        'border-muted-foreground/30 bg-background text-muted-foreground':
                                            !step.isActive && !step.isComplete
                                    }
                                )}
                            >
                                {step.isComplete ? (
                                    <Check className='h-4 w-4' />
                                ) : (
                                    <Circle className='h-4 w-4 fill-current' />
                                )}
                            </div>
                            <div className='hidden text-center sm:block'>
                                <div
                                    className={cn('text-sm font-medium', {
                                        'text-foreground': step.isActive || step.isComplete,
                                        'text-muted-foreground': !step.isActive && !step.isComplete
                                    })}
                                >
                                    {step.label}
                                </div>
                                <div className='text-xs text-muted-foreground'>{step.description}</div>
                            </div>
                        </div>
                        {index < steps.length - 1 && (
                            <div
                                className={cn(
                                    'h-0.5 w-8 sm:w-12',
                                    step.isComplete ? 'bg-primary' : 'bg-muted-foreground/30'
                                )}
                            />
                        )}
                    </li>
                ))}
            </ol>
        </nav>
    );
};
