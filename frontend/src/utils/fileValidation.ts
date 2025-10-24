const ALLOWED_FILE_TYPES = ['application/pdf', 'text/csv', 'application/vnd.ms-excel'];
const ALLOWED_FILE_EXTENSIONS = ['.pdf', '.csv', '.xls'];
const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB
const MAX_FILES = 10;

export interface FileValidationError {
    type: 'file_type' | 'file_size' | 'file_count' | 'file_name';
    message: string;
    fileName?: string;
}

export const validateFile = (file: File): FileValidationError[] => {
    const errors: FileValidationError[] = [];

    // Check file type
    const hasValidType =
        ALLOWED_FILE_TYPES.includes(file.type) ||
        ALLOWED_FILE_EXTENSIONS.some(ext => file.name.toLowerCase().endsWith(ext));

    if (!hasValidType) {
        errors.push({
            type: 'file_type',
            message: 'File type not supported. Please upload PDF, CSV, or Excel files only.',
            fileName: file.name
        });
    }

    // Check file size
    if (file.size > MAX_FILE_SIZE) {
        errors.push({
            type: 'file_size',
            message: `File size too large. Maximum size is ${MAX_FILE_SIZE / (1024 * 1024)}MB.`,
            fileName: file.name
        });
    }

    // Check file name
    if (file.name.length > 100) {
        errors.push({
            type: 'file_name',
            message: 'File name is too long. Maximum length is 100 characters.',
            fileName: file.name
        });
    }

    return errors;
};

export const validateFileList = (files: FileList | File[]): FileValidationError[] => {
    const errors: FileValidationError[] = [];
    const fileArray = Array.from(files);

    // Check file count
    if (fileArray.length > MAX_FILES) {
        errors.push({
            type: 'file_count',
            message: `Too many files. Maximum is ${MAX_FILES} files.`
        });
    }

    // Validate each file
    fileArray.forEach(file => {
        errors.push(...validateFile(file));
    });

    return errors;
};

export const getFileIcon = (fileName: string): string => {
    const extension = fileName.toLowerCase().split('.').pop();
    switch (extension) {
        case 'pdf':
            return '📄';
        case 'csv':
            return '📊';
        case 'xls':
        case 'xlsx':
            return '📈';
        default:
            return '📋';
    }
};

export const formatFileSize = (bytes: number): string => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
};
