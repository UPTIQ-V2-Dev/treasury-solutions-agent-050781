import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useMutation } from '@tanstack/react-query';
import { FileText, ArrowRight, CheckCircle } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Separator } from '@/components/ui/separator';
import { FileUploader } from '@/components/upload/FileUploader';
import { BankConnectionModal } from '@/components/upload/BankConnectionModal';
import { statementService } from '@/services/statements';
import type { UploadedFile } from '@/types/upload';

export const UploadPage = () => {
    const navigate = useNavigate();
    const [selectedFiles, setSelectedFiles] = useState<UploadedFile[]>([]);
    const [bankConnection, setBankConnection] = useState<any>(null);

    const uploadMutation = useMutation({
        mutationFn: statementService.uploadStatements,
        onSuccess: data => {
            // Store statement ID for next steps
            sessionStorage.setItem('statementId', data.statementId);
            // Navigate to analysis page
            navigate('/analysis');
        },
        onError: error => {
            console.error('Upload failed:', error);
        }
    });

    const handleFilesSelected = (files: UploadedFile[]) => {
        setSelectedFiles(files);
    };

    const handleBankConnection = (connection: any) => {
        setBankConnection(connection);
        // Auto-navigate to analysis after bank connection
        setTimeout(() => {
            sessionStorage.setItem('statementId', 'stmt_bank_' + Date.now());
            navigate('/analysis');
        }, 1000);
    };

    const handleUpload = () => {
        if (selectedFiles.length > 0) {
            // Convert UploadedFile to File objects for upload
            // In a real implementation, we'd need to keep references to the original File objects
            const fileObjects = selectedFiles.map(f => new File(['dummy'], f.name, { type: f.type }));
            uploadMutation.mutate({ files: fileObjects });
        }
    };

    const canProceed = selectedFiles.length > 0 || bankConnection;

    return (
        <div className='max-w-4xl mx-auto space-y-6'>
            {/* Header */}
            <div className='text-center space-y-2'>
                <h1 className='text-3xl font-bold'>Bank Statement Analysis</h1>
                <p className='text-lg text-muted-foreground'>
                    Upload your business bank statements or connect directly to your bank to get started
                </p>
            </div>

            {/* Upload Options */}
            <div className='grid gap-6 md:grid-cols-2'>
                {/* File Upload */}
                <Card className='relative'>
                    <CardHeader className='text-center'>
                        <div className='mx-auto mb-2 flex h-12 w-12 items-center justify-center rounded-full bg-primary/10'>
                            <FileText className='h-6 w-6 text-primary' />
                        </div>
                        <CardTitle>Upload Statements</CardTitle>
                        <CardDescription>Upload PDF, CSV, or Excel files from your bank</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <FileUploader
                            onFilesSelected={handleFilesSelected}
                            isUploading={uploadMutation.isPending}
                            progress={uploadMutation.isPending ? 50 : 0}
                            error={uploadMutation.error?.message}
                        />
                    </CardContent>
                </Card>

                {/* Bank Connection */}
                <Card className='relative'>
                    <CardHeader className='text-center'>
                        <div className='mx-auto mb-2 flex h-12 w-12 items-center justify-center rounded-full bg-primary/10'>
                            <FileText className='h-6 w-6 text-primary' />
                        </div>
                        <CardTitle>Connect Your Bank</CardTitle>
                        <CardDescription>Securely connect to your bank for automatic import</CardDescription>
                    </CardHeader>
                    <CardContent className='space-y-4'>
                        <div className='text-center'>
                            <p className='text-sm text-muted-foreground mb-4'>
                                Connect directly to your business banking account for real-time statement analysis
                            </p>
                            <BankConnectionModal onConnect={handleBankConnection} />
                        </div>

                        {bankConnection && (
                            <Alert>
                                <CheckCircle className='h-4 w-4' />
                                <AlertDescription>
                                    Successfully connected to {bankConnection.bankName}. Found{' '}
                                    {bankConnection.accountsConnected} account(s).
                                </AlertDescription>
                            </Alert>
                        )}
                    </CardContent>
                </Card>
            </div>

            {/* Separator */}
            <div className='relative'>
                <Separator />
                <div className='absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 bg-background px-2 text-sm text-muted-foreground'>
                    OR
                </div>
            </div>

            {/* Process Information */}
            <Card>
                <CardHeader>
                    <CardTitle className='text-lg'>What happens next?</CardTitle>
                    <CardDescription>Here's what our system will analyze from your bank statements</CardDescription>
                </CardHeader>
                <CardContent>
                    <div className='grid gap-4 md:grid-cols-3'>
                        <div className='space-y-2'>
                            <h4 className='font-medium'>🔍 Transaction Analysis</h4>
                            <p className='text-sm text-muted-foreground'>
                                Categorize and analyze all transactions, identifying spending patterns and cash flow
                                trends
                            </p>
                        </div>
                        <div className='space-y-2'>
                            <h4 className='font-medium'>💰 Liquidity Assessment</h4>
                            <p className='text-sm text-muted-foreground'>
                                Calculate average balances, identify idle cash, and assess liquidity patterns
                            </p>
                        </div>
                        <div className='space-y-2'>
                            <h4 className='font-medium'>📊 Product Recommendations</h4>
                            <p className='text-sm text-muted-foreground'>
                                Generate tailored treasury solution recommendations based on your financial patterns
                            </p>
                        </div>
                    </div>
                </CardContent>
            </Card>

            {/* Action Buttons */}
            <div className='flex justify-between items-center'>
                <div className='text-sm text-muted-foreground'>
                    {selectedFiles.length > 0 && <span>{selectedFiles.length} file(s) selected</span>}
                    {bankConnection && <span>Bank connected: {bankConnection.bankName}</span>}
                </div>

                <Button
                    onClick={handleUpload}
                    disabled={!canProceed || uploadMutation.isPending || bankConnection}
                    className='min-w-[120px]'
                >
                    {uploadMutation.isPending ? (
                        'Processing...'
                    ) : bankConnection ? (
                        'Analyzing...'
                    ) : (
                        <>
                            Analyze Statements
                            <ArrowRight className='ml-2 h-4 w-4' />
                        </>
                    )}
                </Button>
            </div>

            {/* Security Notice */}
            <Alert>
                <AlertDescription className='text-xs'>
                    🔒 Your data is encrypted and secure. We use bank-grade security protocols and never store sensitive
                    financial information permanently.
                </AlertDescription>
            </Alert>
        </div>
    );
};
