import { describe, it, expect, vi, beforeEach } from 'vitest';
import { statementService } from './statements';
import {
    mockUploadResponse,
    mockBankConnectionResponse,
    mockStatementAnalysis,
    mockAnalysisPreview
} from '@/data/mockData';

// Mock the api module
vi.mock('@/lib/api', () => ({
    api: {
        post: vi.fn(),
        get: vi.fn()
    }
}));

describe('StatementService', () => {
    beforeEach(() => {
        vi.clearAllMocks();
        // Ensure mock data is used
        import.meta.env.VITE_USE_MOCK_DATA = 'true';
    });

    describe('uploadStatements', () => {
        it('should return mock data when VITE_USE_MOCK_DATA is true', async () => {
            const mockFiles = [new File(['content'], 'statement.pdf', { type: 'application/pdf' })];

            const result = await statementService.uploadStatements({ files: mockFiles });

            expect(result).toEqual(mockUploadResponse);
            expect(result.success).toBe(true);
            expect(result.statementId).toBe('stmt_12345');
        });

        it('should handle upload request with client ID', async () => {
            const mockFiles = [new File(['content'], 'statement.pdf', { type: 'application/pdf' })];

            const result = await statementService.uploadStatements({
                files: mockFiles,
                clientId: 'client_123'
            });

            expect(result).toEqual(mockUploadResponse);
        });

        it('should handle multiple files', async () => {
            const mockFiles = [
                new File(['content1'], 'statement1.pdf', { type: 'application/pdf' }),
                new File(['content2'], 'statement2.csv', { type: 'text/csv' })
            ];

            const result = await statementService.uploadStatements({ files: mockFiles });

            expect(result).toEqual(mockUploadResponse);
            expect(result.filesProcessed).toBe(2);
        });
    });

    describe('connectBank', () => {
        it('should return mock bank connection response', async () => {
            const request = {
                bankId: 'demo-bank',
                credentials: {
                    username: 'testuser',
                    password: 'testpass'
                },
                accountIds: ['acc_123', 'acc_456']
            };

            const result = await statementService.connectBank(request);

            expect(result).toEqual(mockBankConnectionResponse);
            expect(result.success).toBe(true);
            expect(result.connectionId).toBe('conn_67890');
        });
    });

    describe('getProcessingStatus', () => {
        it('should return mock statement analysis', async () => {
            const statementId = 'stmt_12345';

            const result = await statementService.getProcessingStatus(statementId);

            expect(result).toEqual(mockStatementAnalysis);
            expect(result.statementId).toBe(statementId);
            expect(result.processingState.status).toBe('completed');
        });

        it('should handle different statement IDs', async () => {
            const statementId = 'stmt_67890';

            const result = await statementService.getProcessingStatus(statementId);

            expect(result).toEqual(mockStatementAnalysis);
            // In mock mode, it returns the same mock data regardless of ID
            expect(result.transactionCount).toBe(187);
        });
    });

    describe('getAnalysisPreview', () => {
        it('should return mock analysis preview', async () => {
            const statementId = 'stmt_12345';

            const result = await statementService.getAnalysisPreview(statementId);

            expect(result).toEqual(mockAnalysisPreview);
            expect(result.totalTransactions).toBe(187);
            expect(result.categorySummary).toHaveLength(5);
            expect(result.topTransactions).toHaveLength(3);
        });

        it('should return consistent data structure', async () => {
            const result = await statementService.getAnalysisPreview('any_id');

            expect(result).toHaveProperty('totalTransactions');
            expect(result).toHaveProperty('dateRange');
            expect(result).toHaveProperty('categorySummary');
            expect(result).toHaveProperty('topTransactions');

            expect(result.dateRange).toHaveProperty('startDate');
            expect(result.dateRange).toHaveProperty('endDate');
        });
    });

    describe('error handling', () => {
        it('should handle service call delays', async () => {
            const startTime = Date.now();
            await statementService.uploadStatements({ files: [] });
            const endTime = Date.now();

            // Mock API delay should take some time
            expect(endTime - startTime).toBeGreaterThan(100); // At least 100ms
        });

        it('should return consistent mock data across calls', async () => {
            const result1 = await statementService.getProcessingStatus('stmt_1');
            const result2 = await statementService.getProcessingStatus('stmt_2');

            // Mock data should be the same regardless of input
            expect(result1.averageBalance).toBe(result2.averageBalance);
            expect(result1.transactionCount).toBe(result2.transactionCount);
        });
    });

    describe('data validation', () => {
        it('should return valid upload response structure', async () => {
            const result = await statementService.uploadStatements({ files: [] });

            expect(result).toHaveProperty('success');
            expect(result).toHaveProperty('statementId');
            expect(result).toHaveProperty('message');
            expect(result).toHaveProperty('filesProcessed');

            expect(typeof result.success).toBe('boolean');
            expect(typeof result.statementId).toBe('string');
            expect(typeof result.message).toBe('string');
            expect(typeof result.filesProcessed).toBe('number');
        });

        it('should return valid processing status structure', async () => {
            const result = await statementService.getProcessingStatus('test_id');

            expect(result).toHaveProperty('statementId');
            expect(result).toHaveProperty('processingState');
            expect(result).toHaveProperty('transactionCount');
            expect(result).toHaveProperty('parsedTransactions');

            expect(result.processingState).toHaveProperty('status');
            expect(result.processingState).toHaveProperty('progress');
            expect(Array.isArray(result.parsedTransactions)).toBe(true);
        });
    });
});
