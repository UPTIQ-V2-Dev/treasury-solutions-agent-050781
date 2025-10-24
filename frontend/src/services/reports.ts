import { api } from '@/lib/api';
import type { Report, ReportExportRequest, ShareRequest } from '@/types/reports';

export const generateReport = async (clientId: string): Promise<Report> => {
    if (import.meta.env.VITE_USE_MOCK_DATA === 'true') {
        return {
            id: 'report_001',
            title: 'Treasury Analysis Report',
            subtitle: 'Business Banking Statement Analysis & Recommendations',
            generatedAt: new Date().toISOString(),
            generatedBy: 'Treasury Analysis System',
            clientInfo: {
                name: 'Demo Business Inc.',
                accountNumber: '****1234',
                email: 'demo@business.com'
            },
            sections: [
                {
                    id: 'executive_summary',
                    title: 'Executive Summary',
                    content:
                        'Analysis of your business banking patterns reveals significant opportunities for treasury optimization...'
                },
                {
                    id: 'cash_flow_analysis',
                    title: 'Cash Flow Analysis',
                    content: 'Your business maintains healthy cash flows with consistent monthly patterns...'
                },
                {
                    id: 'recommendations',
                    title: 'Recommended Treasury Solutions',
                    content: 'Based on the analysis, we recommend implementing 2 treasury solutions...'
                }
            ],
            summary: {
                keyFindings: [
                    'Average excess balance of $225,000 suitable for investment sweep',
                    '80% of vendor payments via manual checks creating inefficiency',
                    'Strong liquidity position with optimization opportunities'
                ],
                recommendations: ['Implement Automated Investment Sweep', 'Setup ACH Origination Service'],
                totalValue: 12100
            }
        };
    }

    const response = await api.post('/reports/generate', { clientId });
    return response.data;
};

export const exportReport = async (request: ReportExportRequest): Promise<{ downloadUrl: string }> => {
    if (import.meta.env.VITE_USE_MOCK_DATA === 'true') {
        return {
            downloadUrl: `https://example.com/reports/${request.reportId}.${request.format}`
        };
    }

    const response = await api.post('/reports/export', request);
    return response.data;
};

export const shareReport = async (request: ShareRequest): Promise<{ success: boolean; message: string }> => {
    if (import.meta.env.VITE_USE_MOCK_DATA === 'true') {
        return {
            success: true,
            message: `Report shared with ${request.recipients.length} recipients successfully`
        };
    }

    const response = await api.post('/reports/share', request);
    return response.data;
};
