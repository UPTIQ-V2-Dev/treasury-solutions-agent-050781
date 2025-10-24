import { api } from '@/lib/api';
import type { Recommendation, TreasuryProduct } from '@/types/recommendations';

export const getRecommendations = async (clientId: string): Promise<Recommendation[]> => {
    if (import.meta.env.VITE_USE_MOCK_DATA === 'true') {
        const { mockRecommendations } = await import('@/data/mockData');
        return mockRecommendations;
    }

    const response = await api.get(`/recommendations/${clientId}`);
    return response.data;
};

export const getProductCatalog = async (): Promise<TreasuryProduct[]> => {
    if (import.meta.env.VITE_USE_MOCK_DATA === 'true') {
        const { mockTreasuryProducts } = await import('@/data/mockData');
        return mockTreasuryProducts;
    }

    const response = await api.get('/products/catalog');
    return response.data;
};

export const acceptRecommendation = async (
    recommendationId: string
): Promise<{ success: boolean; message: string }> => {
    if (import.meta.env.VITE_USE_MOCK_DATA === 'true') {
        return {
            success: true,
            message: `Recommendation ${recommendationId} accepted successfully`
        };
    }

    const response = await api.post(`/recommendations/${recommendationId}/accept`);
    return response.data;
};
