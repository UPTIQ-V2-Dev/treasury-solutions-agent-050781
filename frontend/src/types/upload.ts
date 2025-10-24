export interface UploadedFile {
    id: string;
    name: string;
    size: number;
    type: string;
    lastModified: number;
    content?: string;
}

export interface FileUploadState {
    files: UploadedFile[];
    isUploading: boolean;
    progress: number;
    error: string | null;
}

export interface BankConnection {
    id: string;
    bankName: string;
    accountNumber: string;
    accountType: string;
    isConnected: boolean;
}

export interface UploadRequest {
    files: File[];
    clientId?: string;
}

export interface UploadResponse {
    success: boolean;
    statementId: string;
    message: string;
    filesProcessed: number;
}

export interface BankConnectionRequest {
    bankId: string;
    credentials: {
        username: string;
        password: string;
    };
    accountIds: string[];
}

export interface BankConnectionResponse {
    success: boolean;
    connectionId: string;
    accountsConnected: number;
    message: string;
}
