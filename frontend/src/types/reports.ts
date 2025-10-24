export type ReportFormat = 'pdf' | 'html' | 'excel';

export type ReportSection = {
    id: string;
    title: string;
    content: string;
    data?: any;
    charts?: string[];
};

export type Report = {
    id: string;
    title: string;
    subtitle?: string;
    generatedAt: string;
    generatedBy: string;
    clientInfo?: {
        name: string;
        accountNumber: string;
        email?: string;
    };
    sections: ReportSection[];
    summary: {
        keyFindings: string[];
        recommendations: string[];
        totalValue: number;
    };
};

export type ReportExportRequest = {
    reportId: string;
    format: ReportFormat;
    includeSections?: string[];
    customBranding?: {
        logo?: string;
        companyName?: string;
        colors?: {
            primary: string;
            secondary: string;
        };
    };
};

export type ShareRequest = {
    reportId: string;
    recipients: string[];
    subject?: string;
    message?: string;
    includeAttachment: boolean;
    attachmentFormat?: ReportFormat;
};
