export type ProcessingStatus = 'pending' | 'processing' | 'completed' | 'failed';

export type TransactionType = 'credit' | 'debit' | 'transfer' | 'check' | 'ach' | 'wire' | 'card';

export type TransactionCategory =
    | 'payroll'
    | 'vendor_payments'
    | 'loan_payments'
    | 'taxes'
    | 'utilities'
    | 'merchant_deposits'
    | 'transfers'
    | 'fees'
    | 'other';

export interface Transaction {
    id: string;
    date: string;
    description: string;
    amount: number;
    type: TransactionType;
    category: TransactionCategory;
    counterparty?: string;
    balanceAfter: number;
    confidence: number;
}

export interface ProcessingState {
    status: ProcessingStatus;
    progress: number;
    currentStep: string;
    estimatedTimeRemaining?: number;
    error?: string;
}

export interface StatementAnalysis {
    statementId: string;
    accountNumber: string;
    accountType: string;
    statementPeriod: {
        startDate: string;
        endDate: string;
    };
    processingState: ProcessingState;
    transactionCount: number;
    totalCredits: number;
    totalDebits: number;
    averageBalance: number;
    parsedTransactions: Transaction[];
}

export interface CategorySummary {
    category: TransactionCategory;
    transactionCount: number;
    totalAmount: number;
    percentage: number;
}

export interface AnalysisPreview {
    totalTransactions: number;
    dateRange: {
        startDate: string;
        endDate: string;
    };
    categorySummary: CategorySummary[];
    topTransactions: Transaction[];
}
