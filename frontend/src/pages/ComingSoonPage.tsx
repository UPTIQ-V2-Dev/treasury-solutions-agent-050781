import { useNavigate } from 'react-router-dom';
import { Construction, ArrowLeft } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';

interface ComingSoonPageProps {
    title: string;
    description: string;
    features?: string[];
}

export const ComingSoonPage = ({ title, description, features = [] }: ComingSoonPageProps) => {
    const navigate = useNavigate();

    return (
        <div className='max-w-2xl mx-auto text-center space-y-6'>
            <div className='space-y-4'>
                <div className='mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-muted'>
                    <Construction className='h-10 w-10 text-muted-foreground' />
                </div>
                <div className='space-y-2'>
                    <h1 className='text-3xl font-bold'>{title}</h1>
                    <p className='text-lg text-muted-foreground max-w-md mx-auto'>{description}</p>
                </div>
            </div>

            {features.length > 0 && (
                <Card>
                    <CardHeader>
                        <CardTitle className='text-lg'>Coming Soon</CardTitle>
                        <CardDescription>Here's what we're working on for this feature:</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <ul className='text-sm space-y-2 text-left max-w-md mx-auto'>
                            {features.map((feature, index) => (
                                <li
                                    key={index}
                                    className='flex items-start gap-2'
                                >
                                    <span className='text-muted-foreground'>•</span>
                                    <span>{feature}</span>
                                </li>
                            ))}
                        </ul>
                    </CardContent>
                </Card>
            )}

            <div className='flex justify-center gap-4'>
                <Button
                    variant='outline'
                    onClick={() => navigate(-1)}
                >
                    <ArrowLeft className='mr-2 h-4 w-4' />
                    Go Back
                </Button>
                <Button onClick={() => navigate('/')}>Start Analysis</Button>
            </div>
        </div>
    );
};
