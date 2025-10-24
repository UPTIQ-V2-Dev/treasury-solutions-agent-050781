import { Outlet, useLocation } from 'react-router-dom';
import { Header } from './Header';
import type { NavigationStep, AppStep } from '@/types/navigation';

const steps: NavigationStep[] = [
    {
        id: 'upload',
        label: 'Upload',
        description: 'Upload statements',
        order: 1,
        isComplete: false,
        isActive: true,
        isAccessible: true
    },
    {
        id: 'analysis',
        label: 'Analysis',
        description: 'Processing data',
        order: 2,
        isComplete: false,
        isActive: false,
        isAccessible: false
    },
    {
        id: 'dashboard',
        label: 'Overview',
        description: 'View insights',
        order: 3,
        isComplete: false,
        isActive: false,
        isAccessible: false
    },
    {
        id: 'recommendations',
        label: 'Recommendations',
        description: 'Treasury solutions',
        order: 4,
        isComplete: false,
        isActive: false,
        isAccessible: false
    },
    {
        id: 'review',
        label: 'Review',
        description: 'Summary & export',
        order: 5,
        isComplete: false,
        isActive: false,
        isAccessible: false
    }
];

const getStepFromPath = (pathname: string): AppStep => {
    if (pathname.includes('/analysis')) return 'analysis';
    if (pathname.includes('/dashboard')) return 'dashboard';
    if (pathname.includes('/recommendations')) return 'recommendations';
    if (pathname.includes('/review')) return 'review';
    return 'upload';
};

export const AppLayout = () => {
    const location = useLocation();
    const currentStep = getStepFromPath(location.pathname);

    const updatedSteps = steps.map(step => ({
        ...step,
        isActive: step.id === currentStep
    }));

    return (
        <div className='min-h-screen bg-background'>
            <Header
                currentStep={currentStep}
                steps={updatedSteps}
            />
            <main className='container mx-auto px-4 py-8'>
                <Outlet />
            </main>
        </div>
    );
};
