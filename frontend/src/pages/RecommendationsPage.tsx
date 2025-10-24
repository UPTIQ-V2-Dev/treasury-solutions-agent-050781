import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { AlertCircle, Filter, SortDesc } from 'lucide-react';
import { ProductCard } from '@/components/recommendations/ProductCard';
import { BenefitCalculator } from '@/components/recommendations/BenefitCalculator';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { getRecommendations } from '@/services/recommendations';
import { sortRecommendationsByValue } from '@/utils/benefitCalculations';
import type { Recommendation } from '@/types/recommendations';

export const RecommendationsPage = () => {
    const [acceptedRecommendations, setAcceptedRecommendations] = useState<string[]>([]);
    const [sortBy, setSortBy] = useState<'priority' | 'value' | 'name'>('priority');
    const [filterBy, setFilterBy] = useState<'all' | 'high' | 'medium' | 'low'>('all');

    const {
        data: recommendations = [],
        isLoading,
        error
    } = useQuery({
        queryKey: ['recommendations', 'demo-client'],
        queryFn: () => getRecommendations('demo-client')
    });

    const handleAcceptRecommendation = (recommendationId: string) => {
        setAcceptedRecommendations(prev => (prev.includes(recommendationId) ? prev : [...prev, recommendationId]));
    };

    const sortedAndFilteredRecommendations = (recommendations: Recommendation[]) => {
        let filtered = recommendations;

        // Apply filter
        if (filterBy !== 'all') {
            filtered = filtered.filter(r => r.priority === filterBy);
        }

        // Apply sort
        switch (sortBy) {
            case 'value':
                return sortRecommendationsByValue(filtered);
            case 'name':
                return [...filtered].sort((a, b) => a.product.name.localeCompare(b.product.name));
            case 'priority':
            default:
                return [...filtered].sort((a, b) => {
                    const priorityOrder = { high: 3, medium: 2, low: 1 };
                    return (
                        priorityOrder[b.priority as keyof typeof priorityOrder] -
                        priorityOrder[a.priority as keyof typeof priorityOrder]
                    );
                });
        }
    };

    if (error) {
        return (
            <div className='space-y-6'>
                <div>
                    <h1 className='text-2xl font-bold'>Treasury Recommendations</h1>
                    <p className='text-muted-foreground'>
                        AI-powered treasury product recommendations tailored to your business patterns
                    </p>
                </div>

                <Alert variant='destructive'>
                    <AlertCircle className='h-4 w-4' />
                    <AlertDescription>Failed to load recommendations. Please try again later.</AlertDescription>
                </Alert>
            </div>
        );
    }

    return (
        <div className='space-y-6'>
            <div>
                <h1 className='text-2xl font-bold'>Treasury Recommendations</h1>
                <p className='text-muted-foreground'>
                    AI-powered treasury product recommendations tailored to your business patterns
                </p>
            </div>

            <Tabs
                defaultValue='recommendations'
                className='space-y-4'
            >
                <TabsList>
                    <TabsTrigger value='recommendations'>Recommendations</TabsTrigger>
                    <TabsTrigger value='impact'>Financial Impact</TabsTrigger>
                </TabsList>

                <TabsContent
                    value='recommendations'
                    className='space-y-4'
                >
                    <div className='flex items-center justify-between'>
                        <div className='flex items-center gap-4'>
                            <div className='flex items-center gap-2'>
                                <Filter className='h-4 w-4 text-muted-foreground' />
                                <Select
                                    value={filterBy}
                                    onValueChange={(value: any) => setFilterBy(value)}
                                >
                                    <SelectTrigger className='w-32'>
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value='all'>All Priority</SelectItem>
                                        <SelectItem value='high'>High</SelectItem>
                                        <SelectItem value='medium'>Medium</SelectItem>
                                        <SelectItem value='low'>Low</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>

                            <div className='flex items-center gap-2'>
                                <SortDesc className='h-4 w-4 text-muted-foreground' />
                                <Select
                                    value={sortBy}
                                    onValueChange={(value: any) => setSortBy(value)}
                                >
                                    <SelectTrigger className='w-32'>
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value='priority'>Priority</SelectItem>
                                        <SelectItem value='value'>Value</SelectItem>
                                        <SelectItem value='name'>Name</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                        </div>

                        <div className='text-sm text-muted-foreground'>
                            {recommendations.length} recommendations found
                        </div>
                    </div>

                    {isLoading && (
                        <div className='grid grid-cols-1 lg:grid-cols-2 gap-6'>
                            {Array.from({ length: 4 }).map((_, index) => (
                                <div
                                    key={index}
                                    className='h-80 bg-muted rounded-lg animate-pulse'
                                />
                            ))}
                        </div>
                    )}

                    {!isLoading && recommendations.length === 0 && (
                        <div className='text-center py-12'>
                            <p className='text-muted-foreground'>No recommendations available at this time.</p>
                        </div>
                    )}

                    {!isLoading && recommendations.length > 0 && (
                        <div className='grid grid-cols-1 lg:grid-cols-2 gap-6'>
                            {sortedAndFilteredRecommendations(recommendations).map(recommendation => (
                                <ProductCard
                                    key={recommendation.id}
                                    recommendation={recommendation}
                                    isAccepted={acceptedRecommendations.includes(recommendation.id)}
                                    onAccept={handleAcceptRecommendation}
                                />
                            ))}
                        </div>
                    )}
                </TabsContent>

                <TabsContent value='impact'>
                    <BenefitCalculator
                        recommendations={recommendations}
                        acceptedRecommendations={acceptedRecommendations}
                    />
                </TabsContent>
            </Tabs>
        </div>
    );
};
