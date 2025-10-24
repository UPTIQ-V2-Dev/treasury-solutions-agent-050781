import { http, HttpResponse } from 'msw';
import {
    mockUploadResponse,
    mockBankConnectionResponse,
    mockStatementAnalysis,
    mockAnalysisPreview
} from '@/data/mockData';

const API_BASE_URL = 'http://localhost:3001/api';

export const handlers = [
    // Statement upload endpoint
    http.post(`${API_BASE_URL}/statements/upload`, async () => {
        await new Promise(resolve => setTimeout(resolve, 1000));
        return HttpResponse.json(mockUploadResponse);
    }),

    // Bank connection endpoint
    http.post(`${API_BASE_URL}/statements/connect-bank`, async () => {
        await new Promise(resolve => setTimeout(resolve, 1500));
        return HttpResponse.json(mockBankConnectionResponse);
    }),

    // Processing status endpoint
    http.get(`${API_BASE_URL}/statements/:id/status`, async ({ params }) => {
        const { id } = params;
        await new Promise(resolve => setTimeout(resolve, 500));

        return HttpResponse.json({
            ...mockStatementAnalysis,
            statementId: id
        });
    }),

    // Analysis preview endpoint
    http.get(`${API_BASE_URL}/statements/:id/preview`, async () => {
        await new Promise(resolve => setTimeout(resolve, 500));

        return HttpResponse.json(mockAnalysisPreview);
    }),

    // Error scenarios for testing
    http.post(`${API_BASE_URL}/statements/upload-error`, () => {
        return HttpResponse.json({ error: 'File upload failed', message: 'Invalid file format' }, { status: 400 });
    }),

    // Timeout scenario
    http.post(`${API_BASE_URL}/statements/upload-timeout`, async () => {
        await new Promise(resolve => setTimeout(resolve, 30000)); // Long timeout
        return HttpResponse.json(mockUploadResponse);
    })
];
