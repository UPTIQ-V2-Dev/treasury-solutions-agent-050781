export type AppStep = 'upload' | 'analysis' | 'dashboard' | 'recommendations' | 'review';

export interface NavigationStep {
    id: AppStep;
    label: string;
    description: string;
    order: number;
    isComplete: boolean;
    isActive: boolean;
    isAccessible: boolean;
}

export interface StepIndicatorProps {
    steps: NavigationStep[];
    currentStep: AppStep;
}
