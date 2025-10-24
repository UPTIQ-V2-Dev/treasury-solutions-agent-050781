export type ThresholdConfig = {
    id: string;
    name: string;
    value: number;
    unit: string;
    description: string;
    category: 'liquidity' | 'risk' | 'recommendation';
};

export type AdminConfig = {
    thresholds: ThresholdConfig[];
    systemSettings: {
        mockDataEnabled: boolean;
        autoRecommendations: boolean;
        emailNotifications: boolean;
        reportRetentionDays: number;
    };
    branding: {
        companyName: string;
        logoUrl?: string;
        primaryColor: string;
        secondaryColor: string;
    };
};

export type AuditLogEntry = {
    id: string;
    timestamp: string;
    userId: string;
    userEmail: string;
    action: string;
    resource: string;
    details: string;
    ipAddress?: string;
};

export type UpdateConfigRequest = Partial<AdminConfig>;

export type UserRole = 'USER' | 'ADMIN';

export type CreateUserInput = {
    email: string;
    name: string;
    role: UserRole;
    password: string;
};

export type UpdateUserInput = {
    name?: string;
    role?: UserRole;
    isEmailVerified?: boolean;
};
