import type { PaginatedResponse } from '@/types/api';
import type { AuthResponse, User } from '@/types/user';

export const mockUser: User = {
    id: 1,
    email: 'user@example.com',
    name: 'John Doe',
    role: 'USER',
    isEmailVerified: true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
};

export const mockAdminUser: User = {
    id: 2,
    email: 'admin@example.com',
    name: 'Jane Smith',
    role: 'ADMIN',
    isEmailVerified: true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
};

export const mockUsers: User[] = [mockUser, mockAdminUser];

export const mockAuthResponse: AuthResponse = {
    user: mockUser,
    tokens: {
        access: {
            token: 'mock-access-token',
            expires: new Date(Date.now() + 15 * 60 * 1000).toISOString()
        },
        refresh: {
            token: 'mock-refresh-token',
            expires: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString()
        }
    }
};

export const mockPaginatedUsers: PaginatedResponse<User> = {
    results: mockUsers,
    page: 1,
    limit: 10,
    totalPages: 1,
    totalResults: 2
};

// Treasury Solutions Mock Data
import type { UploadResponse, BankConnectionResponse } from '@/types/upload';
import type { Transaction, StatementAnalysis, AnalysisPreview, CategorySummary } from '@/types/analysis';
import type { TreasuryProduct, Recommendation } from '@/types/recommendations';

export const mockUploadResponse: UploadResponse = {
    success: true,
    statementId: 'stmt_12345',
    message: 'Files uploaded successfully and processing started',
    filesProcessed: 2
};

export const mockBankConnectionResponse: BankConnectionResponse = {
    success: true,
    connectionId: 'conn_67890',
    accountsConnected: 2,
    message: 'Successfully connected to Demo Bank'
};

export const mockTransactions: Transaction[] = [
    {
        id: 'txn_001',
        date: '2024-10-20',
        description: 'PAYROLL DEPOSIT',
        amount: 45000.0,
        type: 'ach',
        category: 'payroll',
        counterparty: 'ABC Corp Payroll',
        balanceAfter: 245000.0,
        confidence: 0.95
    },
    {
        id: 'txn_002',
        date: '2024-10-19',
        description: 'ACH VENDOR PAYMENT',
        amount: -12500.0,
        type: 'ach',
        category: 'vendor_payments',
        counterparty: 'XYZ Supplies Inc',
        balanceAfter: 200000.0,
        confidence: 0.92
    },
    {
        id: 'txn_003',
        date: '2024-10-18',
        description: 'MERCHANT DEPOSIT',
        amount: 8750.0,
        type: 'card',
        category: 'merchant_deposits',
        counterparty: 'Card Processing',
        balanceAfter: 212500.0,
        confidence: 0.88
    },
    {
        id: 'txn_004',
        date: '2024-10-17',
        description: 'UTILITIES PAYMENT',
        amount: -2400.0,
        type: 'ach',
        category: 'utilities',
        counterparty: 'Metro Power Co',
        balanceAfter: 203750.0,
        confidence: 0.91
    },
    {
        id: 'txn_005',
        date: '2024-10-16',
        description: 'WIRE TRANSFER OUT',
        amount: -50000.0,
        type: 'wire',
        category: 'transfers',
        counterparty: 'Investment Account',
        balanceAfter: 206150.0,
        confidence: 0.97
    }
];

export const mockCategorySummary: CategorySummary[] = [
    {
        category: 'payroll',
        transactionCount: 4,
        totalAmount: 180000.0,
        percentage: 42.5
    },
    {
        category: 'vendor_payments',
        transactionCount: 15,
        totalAmount: 125000.0,
        percentage: 29.5
    },
    {
        category: 'merchant_deposits',
        transactionCount: 25,
        totalAmount: 87500.0,
        percentage: 20.6
    },
    {
        category: 'utilities',
        transactionCount: 6,
        totalAmount: 18500.0,
        percentage: 4.4
    },
    {
        category: 'transfers',
        transactionCount: 3,
        totalAmount: 75000.0,
        percentage: 17.7
    }
];

export const mockStatementAnalysis: StatementAnalysis = {
    statementId: 'stmt_12345',
    accountNumber: '****1234',
    accountType: 'Business Checking',
    statementPeriod: {
        startDate: '2024-09-20',
        endDate: '2024-10-20'
    },
    processingState: {
        status: 'completed',
        progress: 100,
        currentStep: 'Analysis complete'
    },
    transactionCount: 187,
    totalCredits: 425000.0,
    totalDebits: -198750.0,
    averageBalance: 225000.0,
    parsedTransactions: mockTransactions
};

export const mockAnalysisPreview: AnalysisPreview = {
    totalTransactions: 187,
    dateRange: {
        startDate: '2024-09-20',
        endDate: '2024-10-20'
    },
    categorySummary: mockCategorySummary,
    topTransactions: mockTransactions.slice(0, 3)
};

export const mockTreasuryProducts: TreasuryProduct[] = [
    {
        id: 'prod_sweep',
        name: 'Automated Investment Sweep',
        type: 'investment_sweep',
        description: 'Automatically invest excess cash balances to earn higher yields',
        features: ['Automatic daily sweeps', 'FDIC insured investments', 'Next-day liquidity', 'Real-time reporting'],
        eligibilityRequirements: {
            minimumBalance: 250000,
            accountTypes: ['Business Checking']
        },
        pricing: {
            monthlyFee: 25,
            yieldRate: 4.5
        },
        benefits: ['Earn 4.5% APY on swept balances', 'Maintain liquidity for operations', 'Automated management']
    },
    {
        id: 'prod_ach',
        name: 'ACH Origination Service',
        type: 'ach_origination',
        description: 'Streamline vendor payments with automated ACH processing',
        features: [
            'Batch payment processing',
            'Same-day ACH available',
            'Payment approval workflow',
            'Detailed reporting'
        ],
        eligibilityRequirements: {
            minimumTransactionVolume: 100
        },
        pricing: {
            monthlyFee: 15,
            transactionFee: 0.25
        },
        benefits: ['Reduce check processing costs', 'Faster payment processing', 'Enhanced security']
    }
];

export const mockRecommendations: Recommendation[] = [
    {
        id: 'rec_001',
        productId: 'prod_sweep',
        product: mockTreasuryProducts[0],
        priority: 'high',
        rationale:
            'Analysis shows consistent idle balances exceeding $250K for 30+ days, indicating opportunity for yield optimization',
        dataSource: ['Average daily balance analysis', 'Cash flow patterns'],
        estimatedBenefit: {
            type: 'yield_improvement',
            amount: 8500,
            percentage: 2.1,
            description: 'Annual yield improvement of ~$8,500 based on average excess balances'
        },
        implementationSteps: [
            'Set up investment sweep account',
            'Configure sweep thresholds',
            'Test sweep functionality',
            'Monitor daily operations'
        ],
        createdAt: '2024-10-24T10:00:00Z'
    },
    {
        id: 'rec_002',
        productId: 'prod_ach',
        product: mockTreasuryProducts[1],
        priority: 'medium',
        rationale:
            '80% of vendor payments processed via manual checks, creating operational inefficiency and higher processing costs',
        dataSource: ['Payment method analysis', 'Transaction categorization'],
        estimatedBenefit: {
            type: 'cost_reduction',
            amount: 3600,
            description: 'Annual savings of ~$3,600 from reduced check processing and postage costs'
        },
        implementationSteps: [
            'Set up ACH origination service',
            'Collect vendor banking information',
            'Configure payment workflows',
            'Train staff on new process'
        ],
        createdAt: '2024-10-24T10:05:00Z'
    }
];
