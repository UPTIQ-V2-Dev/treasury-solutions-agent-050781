import { api } from '@/lib/api';
import { mockApiDelay } from '@/lib/utils';
import {
    mockUploadResponse,
    mockBankConnectionResponse,
    mockStatementAnalysis,
    mockAnalysisPreview
} from '@/data/mockData';
import type { UploadRequest, UploadResponse, BankConnectionRequest, BankConnectionResponse } from '@/types/upload';
import type { StatementAnalysis, AnalysisPreview } from '@/types/analysis';

export const statementService = {
    uploadStatements: async (request: UploadRequest): Promise<UploadResponse> => {
        if (import.meta.env.VITE_USE_MOCK_DATA === 'true') {
            console.log('--- MOCK API: uploadStatements ---', request);
            await mockApiDelay();
            return mockUploadResponse;
        }

        const formData = new FormData();
        request.files.forEach((file, index) => {
            formData.append(`files[${index}]`, file);
        });

        if (request.clientId) {
            formData.append('clientId', request.clientId);
        }

        const response = await api.post('/statements/upload', formData, {
            headers: {
                'Content-Type': 'multipart/form-data'
            }
        });

        return response.data;
    },

    connectBank: async (request: BankConnectionRequest): Promise<BankConnectionResponse> => {
        if (import.meta.env.VITE_USE_MOCK_DATA === 'true') {
            console.log('--- MOCK API: connectBank ---', request);
            await mockApiDelay();
            return mockBankConnectionResponse;
        }

        const response = await api.post('/statements/connect-bank', request);
        return response.data;
    },

    getProcessingStatus: async (statementId: string): Promise<StatementAnalysis> => {
        if (import.meta.env.VITE_USE_MOCK_DATA === 'true') {
            console.log('--- MOCK API: getProcessingStatus ---', { statementId });
            await mockApiDelay();
            return mockStatementAnalysis;
        }

        const response = await api.get(`/statements/${statementId}/status`);
        return response.data;
    },

    getAnalysisPreview: async (statementId: string): Promise<AnalysisPreview> => {
        if (import.meta.env.VITE_USE_MOCK_DATA === 'true') {
            console.log('--- MOCK API: getAnalysisPreview ---', { statementId });
            await mockApiDelay();
            return mockAnalysisPreview;
        }

        const response = await api.get(`/statements/${statementId}/preview`);
        return response.data;
    }
};
