import { Building2 } from 'lucide-react';
import { StepIndicator } from '@/components/common/StepIndicator';
import type { NavigationStep, AppStep } from '@/types/navigation';

interface HeaderProps {
    currentStep: AppStep;
    steps: NavigationStep[];
}

export const Header = ({ currentStep, steps }: HeaderProps) => {
    return (
        <header className='border-b bg-background'>
            <div className='container mx-auto'>
                <div className='flex h-16 items-center justify-between px-4'>
                    <div className='flex items-center gap-3'>
                        <div className='flex items-center gap-2'>
                            <Building2 className='h-7 w-7 text-primary' />
                            <div>
                                <h1 className='text-lg font-semibold'>Treasury Solutions</h1>
                                <p className='text-xs text-muted-foreground'>
                                    Bank Statement Analysis & Recommendations
                                </p>
                            </div>
                        </div>
                    </div>
                    <div className='hidden md:block'>
                        <div className='text-sm text-muted-foreground'>
                            Step {steps.findIndex(s => s.id === currentStep) + 1} of {steps.length}
                        </div>
                    </div>
                </div>
                <div className='px-4'>
                    <StepIndicator
                        steps={steps}
                        currentStep={currentStep}
                    />
                </div>
            </div>
        </header>
    );
};
