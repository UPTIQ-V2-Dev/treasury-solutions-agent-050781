export type ProductType =
    | 'sweep_account'
    | 'zero_balance_account'
    | 'merchant_services'
    | 'lockbox'
    | 'remote_deposit_capture'
    | 'ach_origination'
    | 'controlled_disbursement'
    | 'investment_sweep';

export interface TreasuryProduct {
    id: string;
    name: string;
    type: ProductType;
    description: string;
    features: string[];
    eligibilityRequirements: {
        minimumBalance?: number;
        minimumTransactionVolume?: number;
        accountTypes?: string[];
    };
    pricing: {
        monthlyFee?: number;
        transactionFee?: number;
        yieldRate?: number;
    };
    benefits: string[];
}

export interface Recommendation {
    id: string;
    productId: string;
    product: TreasuryProduct;
    priority: 'high' | 'medium' | 'low';
    rationale: string;
    dataSource: string[];
    estimatedBenefit: {
        type: 'yield_improvement' | 'cost_reduction' | 'efficiency_gain';
        amount?: number;
        percentage?: number;
        description: string;
    };
    implementationSteps: string[];
    isAccepted?: boolean;
    createdAt: string;
}

export interface RecommendationSummary {
    totalRecommendations: number;
    acceptedRecommendations: number;
    estimatedTotalBenefit: number;
    topRecommendation: Recommendation;
}

export interface BenefitCalculation {
    currentState: {
        description: string;
        annualCost: number;
    };
    proposedState: {
        description: string;
        annualCost: number;
    };
    netBenefit: {
        amount: number;
        percentage: number;
    };
    paybackPeriod?: number;
}
