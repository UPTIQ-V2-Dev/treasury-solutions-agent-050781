import { DollarSign } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import type { Recommendation } from '@/types/recommendations';
import {
    formatBenefitAmount,
    calculateTotalBenefits,
    categorizeRecommendations,
    formatROI,
    formatPaybackPeriod,
    calculateROI,
    calculatePaybackPeriod
} from '@/utils/benefitCalculations';

interface BenefitCalculatorProps {
    recommendations: Recommendation[];
    acceptedRecommendations?: string[];
}

export const BenefitCalculator = ({ recommendations, acceptedRecommendations = [] }: BenefitCalculatorProps) => {
    const totalBenefits = calculateTotalBenefits(recommendations);
    const acceptedBenefits = calculateTotalBenefits(
        recommendations.filter(r => acceptedRecommendations.includes(r.id))
    );
    const categorized = categorizeRecommendations(recommendations);

    const realizationPercentage = totalBenefits > 0 ? (acceptedBenefits / totalBenefits) * 100 : 0;

    // Calculate average implementation cost (simplified)
    const averageImplementationCost = 2500; // Estimated
    const averageMonthlyBenefit = acceptedBenefits / 12;

    const roi = calculateROI(acceptedBenefits, averageImplementationCost);
    const paybackPeriod = calculatePaybackPeriod(averageImplementationCost, averageMonthlyBenefit);

    return (
        <div className='space-y-6'>
            <Card>
                <CardHeader>
                    <CardTitle className='flex items-center gap-2'>
                        <DollarSign className='h-5 w-5' />
                        Financial Impact Summary
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4'>
                        <div className='space-y-2'>
                            <div className='text-sm text-muted-foreground'>Total Potential</div>
                            <div className='text-2xl font-bold text-green-600'>
                                {formatBenefitAmount(totalBenefits)}
                            </div>
                            <div className='text-xs text-muted-foreground'>Annual savings</div>
                        </div>

                        <div className='space-y-2'>
                            <div className='text-sm text-muted-foreground'>Accepted Benefits</div>
                            <div className='text-2xl font-bold text-blue-600'>
                                {formatBenefitAmount(acceptedBenefits)}
                            </div>
                            <div className='text-xs text-muted-foreground'>Currently realized</div>
                        </div>

                        <div className='space-y-2'>
                            <div className='text-sm text-muted-foreground'>Expected ROI</div>
                            <div className='text-2xl font-bold text-purple-600'>{formatROI(roi)}</div>
                            <div className='text-xs text-muted-foreground'>Return on investment</div>
                        </div>

                        <div className='space-y-2'>
                            <div className='text-sm text-muted-foreground'>Payback Period</div>
                            <div className='text-2xl font-bold text-orange-600'>
                                {formatPaybackPeriod(paybackPeriod)}
                            </div>
                            <div className='text-xs text-muted-foreground'>Time to break even</div>
                        </div>
                    </div>

                    <div className='mt-6 space-y-2'>
                        <div className='flex items-center justify-between text-sm'>
                            <span>Benefit Realization</span>
                            <span className='font-semibold'>{realizationPercentage.toFixed(1)}%</span>
                        </div>
                        <Progress
                            value={realizationPercentage}
                            className='h-2'
                        />
                        <div className='text-xs text-muted-foreground'>
                            {acceptedRecommendations.length} of {recommendations.length} recommendations accepted
                        </div>
                    </div>
                </CardContent>
            </Card>

            <div className='grid grid-cols-1 md:grid-cols-3 gap-4'>
                <Card>
                    <CardHeader className='pb-3'>
                        <CardTitle className='text-sm flex items-center gap-2'>
                            <div className='w-3 h-3 bg-red-500 rounded-full' />
                            High Priority
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className='space-y-2'>
                            <div className='text-lg font-semibold'>
                                {formatBenefitAmount(calculateTotalBenefits(categorized.high))}
                            </div>
                            <div className='text-xs text-muted-foreground'>
                                {categorized.high.length} recommendations
                            </div>
                            <div className='text-xs'>
                                {categorized.high.filter(r => acceptedRecommendations.includes(r.id)).length} accepted
                            </div>
                        </div>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className='pb-3'>
                        <CardTitle className='text-sm flex items-center gap-2'>
                            <div className='w-3 h-3 bg-yellow-500 rounded-full' />
                            Medium Priority
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className='space-y-2'>
                            <div className='text-lg font-semibold'>
                                {formatBenefitAmount(calculateTotalBenefits(categorized.medium))}
                            </div>
                            <div className='text-xs text-muted-foreground'>
                                {categorized.medium.length} recommendations
                            </div>
                            <div className='text-xs'>
                                {categorized.medium.filter(r => acceptedRecommendations.includes(r.id)).length} accepted
                            </div>
                        </div>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className='pb-3'>
                        <CardTitle className='text-sm flex items-center gap-2'>
                            <div className='w-3 h-3 bg-blue-500 rounded-full' />
                            Low Priority
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className='space-y-2'>
                            <div className='text-lg font-semibold'>
                                {formatBenefitAmount(calculateTotalBenefits(categorized.low))}
                            </div>
                            <div className='text-xs text-muted-foreground'>
                                {categorized.low.length} recommendations
                            </div>
                            <div className='text-xs'>
                                {categorized.low.filter(r => acceptedRecommendations.includes(r.id)).length} accepted
                            </div>
                        </div>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
};
