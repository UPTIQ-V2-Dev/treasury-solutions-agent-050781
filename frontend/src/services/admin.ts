import { api } from '@/lib/api';
import type { PaginatedResponse } from '@/types/api';
import type { User } from '@/types/user';
import type { AdminConfig, UpdateConfigRequest, AuditLogEntry, CreateUserInput, UpdateUserInput } from '@/types/admin';

export const getAdminConfig = async (): Promise<AdminConfig> => {
    if (import.meta.env.VITE_USE_MOCK_DATA === 'true') {
        return {
            thresholds: [
                {
                    id: 'liquidity_minimum',
                    name: 'Minimum Liquidity Ratio',
                    value: 0.25,
                    unit: 'ratio',
                    description: 'Minimum liquidity ratio before triggering recommendations',
                    category: 'liquidity'
                },
                {
                    id: 'sweep_threshold',
                    name: 'Investment Sweep Threshold',
                    value: 100000,
                    unit: 'USD',
                    description: 'Minimum excess balance to recommend investment sweep',
                    category: 'recommendation'
                },
                {
                    id: 'ach_volume_threshold',
                    name: 'ACH Volume Threshold',
                    value: 50,
                    unit: 'transactions',
                    description: 'Minimum monthly transactions to recommend ACH origination',
                    category: 'recommendation'
                }
            ],
            systemSettings: {
                mockDataEnabled: true,
                autoRecommendations: true,
                emailNotifications: false,
                reportRetentionDays: 365
            },
            branding: {
                companyName: 'Treasury Solutions Inc.',
                primaryColor: '#3b82f6',
                secondaryColor: '#64748b'
            }
        };
    }

    const response = await api.get('/admin/config');
    return response.data;
};

export const updateAdminConfig = async (config: UpdateConfigRequest): Promise<AdminConfig> => {
    if (import.meta.env.VITE_USE_MOCK_DATA === 'true') {
        // In real implementation, this would update the backend
        return await getAdminConfig();
    }

    const response = await api.put('/admin/config', config);
    return response.data;
};

export const getAuditLogs = async (page: number = 1, limit: number = 10): Promise<PaginatedResponse<AuditLogEntry>> => {
    if (import.meta.env.VITE_USE_MOCK_DATA === 'true') {
        const mockLogs: AuditLogEntry[] = [
            {
                id: 'audit_001',
                timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
                userId: '1',
                userEmail: 'admin@example.com',
                action: 'UPDATE_CONFIG',
                resource: 'thresholds',
                details: 'Updated investment sweep threshold to $100,000',
                ipAddress: '192.168.1.100'
            },
            {
                id: 'audit_002',
                timestamp: new Date(Date.now() - 5 * 60 * 60 * 1000).toISOString(),
                userId: '1',
                userEmail: 'admin@example.com',
                action: 'CREATE_USER',
                resource: 'users',
                details: 'Created new user: john.doe@example.com',
                ipAddress: '192.168.1.100'
            },
            {
                id: 'audit_003',
                timestamp: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
                userId: '2',
                userEmail: 'user@example.com',
                action: 'GENERATE_REPORT',
                resource: 'reports',
                details: 'Generated treasury analysis report for client demo-client',
                ipAddress: '192.168.1.105'
            }
        ];

        return {
            results: mockLogs.slice((page - 1) * limit, page * limit),
            page,
            limit,
            totalPages: Math.ceil(mockLogs.length / limit),
            totalResults: mockLogs.length
        };
    }

    const response = await api.get(`/admin/audit?page=${page}&limit=${limit}`);
    return response.data;
};

export const getUsers = async (page: number = 1, limit: number = 10): Promise<PaginatedResponse<User>> => {
    if (import.meta.env.VITE_USE_MOCK_DATA === 'true') {
        const { mockPaginatedUsers } = await import('@/data/mockData');
        return mockPaginatedUsers;
    }

    const response = await api.get(`/admin/users?page=${page}&limit=${limit}`);
    return response.data;
};

export const createUser = async (userData: CreateUserInput): Promise<User> => {
    if (import.meta.env.VITE_USE_MOCK_DATA === 'true') {
        return {
            id: Date.now(),
            email: userData.email,
            name: userData.name,
            role: userData.role,
            isEmailVerified: false,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
        };
    }

    const response = await api.post('/admin/users', userData);
    return response.data;
};

export const updateUser = async (userId: string | number, userData: UpdateUserInput): Promise<User> => {
    if (import.meta.env.VITE_USE_MOCK_DATA === 'true') {
        const { mockUser } = await import('@/data/mockData');
        return {
            ...mockUser,
            id: typeof userId === 'string' ? parseInt(userId) : userId,
            ...userData,
            updatedAt: new Date().toISOString()
        };
    }

    const response = await api.put(`/admin/users/${userId}`, userData);
    return response.data;
};

export const deleteUser = async (userId: string | number): Promise<{ success: boolean; message: string }> => {
    if (import.meta.env.VITE_USE_MOCK_DATA === 'true') {
        return {
            success: true,
            message: 'User deleted successfully'
        };
    }

    const response = await api.delete(`/admin/users/${userId}`);
    return response.data;
};
