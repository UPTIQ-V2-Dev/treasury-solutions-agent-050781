import { useCallback, useState } from 'react';
import { Upload, X, FileText } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { validateFileList, formatFileSize, type FileValidationError } from '@/utils/fileValidation';
import type { UploadedFile } from '@/types/upload';

interface FileUploaderProps {
    onFilesSelected: (files: UploadedFile[]) => void;
    isUploading?: boolean;
    progress?: number;
    error?: string | null;
}

export const FileUploader = ({ onFilesSelected, isUploading = false, progress = 0, error }: FileUploaderProps) => {
    const [selectedFiles, setSelectedFiles] = useState<UploadedFile[]>([]);
    const [validationErrors, setValidationErrors] = useState<FileValidationError[]>([]);
    const [dragOver, setDragOver] = useState(false);

    const processFiles = useCallback(
        (fileList: FileList | File[]) => {
            const errors = validateFileList(fileList);
            setValidationErrors(errors);

            if (errors.length === 0) {
                const files = Array.from(fileList).map(file => ({
                    id: `${file.name}-${Date.now()}`,
                    name: file.name,
                    size: file.size,
                    type: file.type,
                    lastModified: file.lastModified
                }));
                setSelectedFiles(files);
                onFilesSelected(files);
            }
        },
        [onFilesSelected]
    );

    const handleDragOver = useCallback((e: React.DragEvent) => {
        e.preventDefault();
        setDragOver(true);
    }, []);

    const handleDragLeave = useCallback((e: React.DragEvent) => {
        e.preventDefault();
        setDragOver(false);
    }, []);

    const handleDrop = useCallback(
        (e: React.DragEvent) => {
            e.preventDefault();
            setDragOver(false);
            const files = e.dataTransfer.files;
            if (files.length > 0) {
                processFiles(files);
            }
        },
        [processFiles]
    );

    const handleFileSelect = useCallback(
        (e: React.ChangeEvent<HTMLInputElement>) => {
            const files = e.target.files;
            if (files && files.length > 0) {
                processFiles(files);
            }
        },
        [processFiles]
    );

    const removeFile = useCallback(
        (fileId: string) => {
            const updatedFiles = selectedFiles.filter(f => f.id !== fileId);
            setSelectedFiles(updatedFiles);
            onFilesSelected(updatedFiles);
        },
        [selectedFiles, onFilesSelected]
    );

    const clearAll = useCallback(() => {
        setSelectedFiles([]);
        setValidationErrors([]);
        onFilesSelected([]);
    }, [onFilesSelected]);

    return (
        <div className='space-y-4'>
            {/* Drag & Drop Zone */}
            <div
                className={`
          relative rounded-lg border-2 border-dashed p-8 text-center transition-colors
          ${dragOver ? 'border-primary bg-primary/5' : 'border-muted-foreground/25 hover:border-muted-foreground/50'}
          ${isUploading ? 'pointer-events-none opacity-50' : ''}
        `}
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
            >
                <div className='mx-auto flex max-w-md flex-col items-center gap-4'>
                    <Upload className='h-12 w-12 text-muted-foreground' />
                    <div>
                        <h3 className='text-lg font-semibold'>Upload Bank Statements</h3>
                        <p className='text-sm text-muted-foreground'>
                            Drag and drop your files here, or click to select
                        </p>
                    </div>
                    <div className='text-xs text-muted-foreground'>
                        Supports PDF, CSV, and Excel files up to 10MB each
                    </div>
                    <input
                        type='file'
                        multiple
                        accept='.pdf,.csv,.xls,.xlsx'
                        onChange={handleFileSelect}
                        className='absolute inset-0 cursor-pointer opacity-0'
                        disabled={isUploading}
                    />
                </div>
            </div>

            {/* Upload Progress */}
            {isUploading && (
                <div className='space-y-2'>
                    <div className='flex items-center justify-between text-sm'>
                        <span>Uploading files...</span>
                        <span>{progress}%</span>
                    </div>
                    <Progress
                        value={progress}
                        className='h-2'
                    />
                </div>
            )}

            {/* Validation Errors */}
            {validationErrors.length > 0 && (
                <Alert variant='destructive'>
                    <AlertDescription>
                        <ul className='space-y-1'>
                            {validationErrors.map((error, index) => (
                                <li key={index}>
                                    {error.fileName && <strong>{error.fileName}:</strong>} {error.message}
                                </li>
                            ))}
                        </ul>
                    </AlertDescription>
                </Alert>
            )}

            {/* Upload Error */}
            {error && (
                <Alert variant='destructive'>
                    <AlertDescription>{error}</AlertDescription>
                </Alert>
            )}

            {/* Selected Files List */}
            {selectedFiles.length > 0 && (
                <div className='space-y-3'>
                    <div className='flex items-center justify-between'>
                        <h4 className='text-sm font-medium'>Selected Files ({selectedFiles.length})</h4>
                        <Button
                            variant='ghost'
                            size='sm'
                            onClick={clearAll}
                            disabled={isUploading}
                        >
                            Clear All
                        </Button>
                    </div>
                    <div className='space-y-2'>
                        {selectedFiles.map(file => (
                            <div
                                key={file.id}
                                className='flex items-center justify-between rounded-md border p-3'
                            >
                                <div className='flex items-center gap-3'>
                                    <FileText className='h-5 w-5 text-muted-foreground' />
                                    <div>
                                        <div className='text-sm font-medium'>{file.name}</div>
                                        <div className='text-xs text-muted-foreground'>{formatFileSize(file.size)}</div>
                                    </div>
                                </div>
                                <Button
                                    variant='ghost'
                                    size='sm'
                                    onClick={() => removeFile(file.id)}
                                    disabled={isUploading}
                                    className='h-8 w-8 p-0'
                                >
                                    <X className='h-4 w-4' />
                                </Button>
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
};
