import { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { CheckCircle, Clock, AlertTriangle, TrendingUp, Info } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
    DialogTrigger
} from '@/components/ui/dialog';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { acceptRecommendation } from '@/services/recommendations';
import { formatBenefitAmount, formatBenefitDescription, getBenefitTypeColor } from '@/utils/benefitCalculations';
import type { Recommendation } from '@/types/recommendations';
import { toast } from 'sonner';

interface ProductCardProps {
    recommendation: Recommendation;
    isAccepted?: boolean;
    onAccept?: (recommendationId: string) => void;
}

export const ProductCard = ({ recommendation, isAccepted = false, onAccept }: ProductCardProps) => {
    const [showDetails, setShowDetails] = useState(false);
    const queryClient = useQueryClient();

    const acceptMutation = useMutation({
        mutationFn: acceptRecommendation,
        onSuccess: data => {
            toast.success(data.message);
            queryClient.invalidateQueries({ queryKey: ['recommendations'] });
            onAccept?.(recommendation.id);
        },
        onError: (error: any) => {
            toast.error(error.response?.data?.message || 'Failed to accept recommendation');
        }
    });

    const getPriorityColor = (priority: string) => {
        switch (priority) {
            case 'high':
                return 'bg-red-100 text-red-800 border-red-200';
            case 'medium':
                return 'bg-yellow-100 text-yellow-800 border-yellow-200';
            case 'low':
                return 'bg-blue-100 text-blue-800 border-blue-200';
            default:
                return 'bg-gray-100 text-gray-800 border-gray-200';
        }
    };

    const getPriorityIcon = (priority: string) => {
        switch (priority) {
            case 'high':
                return <AlertTriangle className='h-3 w-3' />;
            case 'medium':
                return <Clock className='h-3 w-3' />;
            case 'low':
                return <Info className='h-3 w-3' />;
            default:
                return <Info className='h-3 w-3' />;
        }
    };

    return (
        <Card className={`transition-all duration-200 ${isAccepted ? 'ring-2 ring-green-500' : 'hover:shadow-md'}`}>
            <CardHeader className='pb-4'>
                <div className='flex items-start justify-between'>
                    <div className='space-y-2'>
                        <CardTitle className='text-lg font-semibold'>{recommendation.product.name}</CardTitle>
                        <p className='text-sm text-muted-foreground'>{recommendation.product.description}</p>
                    </div>
                    <div className='flex items-center gap-2'>
                        <Badge
                            variant='outline'
                            className={`${getPriorityColor(recommendation.priority)} flex items-center gap-1`}
                        >
                            {getPriorityIcon(recommendation.priority)}
                            {recommendation.priority.charAt(0).toUpperCase() + recommendation.priority.slice(1)}
                        </Badge>
                        {isAccepted && (
                            <Badge
                                variant='outline'
                                className='bg-green-100 text-green-800 border-green-200'
                            >
                                <CheckCircle className='h-3 w-3 mr-1' />
                                Accepted
                            </Badge>
                        )}
                    </div>
                </div>
            </CardHeader>

            <CardContent className='space-y-4'>
                <div className='space-y-3'>
                    <div className='flex items-center justify-between p-3 bg-muted/50 rounded-lg'>
                        <div className='flex items-center gap-2'>
                            <TrendingUp
                                className='h-4 w-4'
                                style={{ color: getBenefitTypeColor(recommendation.estimatedBenefit.type) }}
                            />
                            <span className='text-sm font-medium'>
                                {recommendation.estimatedBenefit.type
                                    .replace('_', ' ')
                                    .replace(/\b\w/g, (l: string) => l.toUpperCase())}
                            </span>
                        </div>
                        <div className='text-right'>
                            <div className='text-lg font-bold text-green-600'>
                                {formatBenefitAmount(recommendation.estimatedBenefit.amount || 0)}
                            </div>
                            <div className='text-xs text-muted-foreground'>Annual savings</div>
                        </div>
                    </div>

                    <div className='space-y-2'>
                        <h4 className='text-sm font-medium'>Why this recommendation?</h4>
                        <p className='text-sm text-muted-foreground'>{recommendation.rationale}</p>
                    </div>

                    <div className='space-y-2'>
                        <h4 className='text-sm font-medium'>Key Features</h4>
                        <ul className='text-sm text-muted-foreground space-y-1'>
                            {recommendation.product.features.slice(0, 3).map((feature, index) => (
                                <li
                                    key={index}
                                    className='flex items-start gap-2'
                                >
                                    <span className='text-green-500 mt-0.5'>•</span>
                                    {feature}
                                </li>
                            ))}
                        </ul>
                    </div>
                </div>

                <div className='flex items-center gap-2 pt-4 border-t'>
                    {!isAccepted && (
                        <Button
                            className='flex-1'
                            onClick={() => acceptMutation.mutate(recommendation.id)}
                            disabled={acceptMutation.isPending}
                        >
                            {acceptMutation.isPending ? 'Accepting...' : 'Accept Recommendation'}
                        </Button>
                    )}

                    <Dialog
                        open={showDetails}
                        onOpenChange={setShowDetails}
                    >
                        <DialogTrigger asChild>
                            <Button
                                variant='outline'
                                size={isAccepted ? 'default' : 'sm'}
                            >
                                View Details
                            </Button>
                        </DialogTrigger>
                        <DialogContent className='max-w-2xl'>
                            <DialogHeader>
                                <DialogTitle>{recommendation.product.name}</DialogTitle>
                                <DialogDescription>{recommendation.product.description}</DialogDescription>
                            </DialogHeader>

                            <div className='space-y-4 mt-4'>
                                <div>
                                    <h4 className='font-semibold mb-2'>Financial Impact</h4>
                                    <Alert>
                                        <TrendingUp className='h-4 w-4' />
                                        <AlertDescription>{formatBenefitDescription(recommendation)}</AlertDescription>
                                    </Alert>
                                </div>

                                <div>
                                    <h4 className='font-semibold mb-2'>Implementation Steps</h4>
                                    <ol className='list-decimal list-inside space-y-1 text-sm'>
                                        {recommendation.implementationSteps.map((step, index) => (
                                            <li key={index}>{step}</li>
                                        ))}
                                    </ol>
                                </div>

                                <div>
                                    <h4 className='font-semibold mb-2'>All Features</h4>
                                    <ul className='list-disc list-inside space-y-1 text-sm'>
                                        {recommendation.product.features.map((feature, index) => (
                                            <li key={index}>{feature}</li>
                                        ))}
                                    </ul>
                                </div>

                                <div>
                                    <h4 className='font-semibold mb-2'>Analysis Source</h4>
                                    <ul className='list-disc list-inside space-y-1 text-sm text-muted-foreground'>
                                        {recommendation.dataSource.map((source, index) => (
                                            <li key={index}>{source}</li>
                                        ))}
                                    </ul>
                                </div>

                                {recommendation.product.pricing && (
                                    <div>
                                        <h4 className='font-semibold mb-2'>Pricing</h4>
                                        <div className='text-sm space-y-1'>
                                            {recommendation.product.pricing.monthlyFee && (
                                                <p>Monthly fee: ${recommendation.product.pricing.monthlyFee}</p>
                                            )}
                                            {recommendation.product.pricing.transactionFee && (
                                                <p>Transaction fee: ${recommendation.product.pricing.transactionFee}</p>
                                            )}
                                            {recommendation.product.pricing.yieldRate && (
                                                <p>Yield rate: {recommendation.product.pricing.yieldRate}% APY</p>
                                            )}
                                        </div>
                                    </div>
                                )}
                            </div>
                        </DialogContent>
                    </Dialog>
                </div>
            </CardContent>
        </Card>
    );
};
