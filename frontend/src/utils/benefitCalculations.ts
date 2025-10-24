import type { Recommendation } from '@/types/recommendations';

export const calculateROI = (benefit: number, cost: number): number => {
    if (cost === 0) return 0;
    return ((benefit - cost) / cost) * 100;
};

export const calculatePaybackPeriod = (cost: number, monthlyBenefit: number): number => {
    if (monthlyBenefit <= 0) return Infinity;
    return cost / monthlyBenefit;
};

export const formatBenefitAmount = (amount: number): string => {
    return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD',
        minimumFractionDigits: 0,
        maximumFractionDigits: 0
    }).format(amount);
};

export const formatROI = (roi: number): string => {
    if (!isFinite(roi)) return 'N/A';
    return `${roi.toFixed(1)}%`;
};

export const formatPaybackPeriod = (months: number): string => {
    if (!isFinite(months)) return 'N/A';
    if (months < 1) return 'Less than 1 month';
    if (months === 1) return '1 month';
    if (months < 12) return `${months.toFixed(1)} months`;
    const years = months / 12;
    return `${years.toFixed(1)} years`;
};

export const calculateTotalBenefits = (recommendations: Recommendation[]): number => {
    return recommendations.reduce((total, rec) => {
        return total + (rec.estimatedBenefit.amount || 0);
    }, 0);
};

export const categorizeRecommendations = (recommendations: Recommendation[]) => {
    return {
        high: recommendations.filter(r => r.priority === 'high'),
        medium: recommendations.filter(r => r.priority === 'medium'),
        low: recommendations.filter(r => r.priority === 'low')
    };
};

export const sortRecommendationsByValue = (recommendations: Recommendation[]): Recommendation[] => {
    return [...recommendations].sort((a, b) => {
        const aValue = a.estimatedBenefit.amount || 0;
        const bValue = b.estimatedBenefit.amount || 0;
        return bValue - aValue;
    });
};

export const getBenefitTypeColor = (type: string): string => {
    const colors: Record<string, string> = {
        yield_improvement: '#10b981',
        cost_reduction: '#3b82f6',
        efficiency_gain: '#8b5cf6',
        risk_reduction: '#f59e0b'
    };
    return colors[type] || '#6b7280';
};

export const formatBenefitDescription = (recommendation: Recommendation): string => {
    const { estimatedBenefit } = recommendation;

    if (estimatedBenefit.type === 'yield_improvement') {
        return `Earn ${formatBenefitAmount(estimatedBenefit.amount || 0)} annually in additional yield`;
    }

    if (estimatedBenefit.type === 'cost_reduction') {
        return `Save ${formatBenefitAmount(estimatedBenefit.amount || 0)} annually in operational costs`;
    }

    if (estimatedBenefit.percentage) {
        return `Improve efficiency by ${estimatedBenefit.percentage}%`;
    }

    return estimatedBenefit.description || 'Financial benefit';
};
