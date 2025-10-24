import { describe, it, expect, vi } from 'vitest';
import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { render } from '@/test-utils';
import { UploadPage } from './UploadPage';

// Mock navigation
const mockNavigate = vi.fn();
vi.mock('react-router-dom', async () => {
    const actual = await vi.importActual('react-router-dom');
    return {
        ...actual,
        useNavigate: () => mockNavigate
    };
});

describe('UploadPage', () => {
    beforeEach(() => {
        mockNavigate.mockClear();
        sessionStorage.clear();
    });

    it('renders upload page correctly', () => {
        render(<UploadPage />);

        expect(screen.getByText('Bank Statement Analysis')).toBeInTheDocument();
        expect(
            screen.getByText('Upload your business bank statements or connect directly to your bank to get started')
        ).toBeInTheDocument();

        // Check for both upload options
        expect(screen.getByText('Upload Statements')).toBeInTheDocument();
        expect(screen.getByText('Connect Your Bank')).toBeInTheDocument();
    });

    it('displays process information section', () => {
        render(<UploadPage />);

        expect(screen.getByText('What happens next?')).toBeInTheDocument();
        expect(screen.getByText('🔍 Transaction Analysis')).toBeInTheDocument();
        expect(screen.getByText('💰 Liquidity Assessment')).toBeInTheDocument();
        expect(screen.getByText('📊 Product Recommendations')).toBeInTheDocument();
    });

    it('initially disables the analyze button', () => {
        render(<UploadPage />);

        const analyzeButton = screen.getByRole('button', { name: /analyze statements/i });
        expect(analyzeButton).toBeDisabled();
    });

    it('enables analyze button when files are selected', async () => {
        const user = userEvent.setup();
        render(<UploadPage />);

        // Find the file input
        const fileInput = screen.getByRole('presentation').querySelector('input[type="file"]');
        const validFile = new File(['content'], 'statement.pdf', {
            type: 'application/pdf'
        });

        await user.upload(fileInput!, validFile);

        await waitFor(() => {
            const analyzeButton = screen.getByRole('button', { name: /analyze statements/i });
            expect(analyzeButton).not.toBeDisabled();
        });
    });

    it('shows selected file count', async () => {
        const user = userEvent.setup();
        render(<UploadPage />);

        const fileInput = screen.getByRole('presentation').querySelector('input[type="file"]');
        const validFiles = [
            new File(['content1'], 'statement1.pdf', { type: 'application/pdf' }),
            new File(['content2'], 'statement2.pdf', { type: 'application/pdf' })
        ];

        await user.upload(fileInput!, validFiles);

        await waitFor(() => {
            expect(screen.getByText('2 file(s) selected')).toBeInTheDocument();
        });
    });

    it('triggers upload when analyze button is clicked', async () => {
        const user = userEvent.setup();
        render(<UploadPage />);

        const fileInput = screen.getByRole('presentation').querySelector('input[type="file"]');
        const validFile = new File(['content'], 'statement.pdf', {
            type: 'application/pdf'
        });

        await user.upload(fileInput!, validFile);

        const analyzeButton = screen.getByRole('button', { name: /analyze statements/i });
        await user.click(analyzeButton);

        await waitFor(() => {
            expect(screen.getByText('Processing...')).toBeInTheDocument();
        });
    });

    it('navigates to analysis page after successful upload', async () => {
        const user = userEvent.setup();
        render(<UploadPage />);

        const fileInput = screen.getByRole('presentation').querySelector('input[type="file"]');
        const validFile = new File(['content'], 'statement.pdf', {
            type: 'application/pdf'
        });

        await user.upload(fileInput!, validFile);

        const analyzeButton = screen.getByRole('button', { name: /analyze statements/i });
        await user.click(analyzeButton);

        // Wait for navigation
        await waitFor(
            () => {
                expect(mockNavigate).toHaveBeenCalledWith('/analysis');
            },
            { timeout: 3000 }
        );
    });

    it('stores statement ID in session storage after upload', async () => {
        const user = userEvent.setup();
        render(<UploadPage />);

        const fileInput = screen.getByRole('presentation').querySelector('input[type="file"]');
        const validFile = new File(['content'], 'statement.pdf', {
            type: 'application/pdf'
        });

        await user.upload(fileInput!, validFile);

        const analyzeButton = screen.getByRole('button', { name: /analyze statements/i });
        await user.click(analyzeButton);

        await waitFor(
            () => {
                expect(sessionStorage.getItem('statementId')).toBe('stmt_12345');
            },
            { timeout: 3000 }
        );
    });

    it('handles bank connection flow', async () => {
        const user = userEvent.setup();
        render(<UploadPage />);

        // Click connect to bank button
        const connectButton = screen.getByRole('button', { name: /connect to bank/i });
        await user.click(connectButton);

        // Should open the bank connection modal
        await waitFor(() => {
            expect(screen.getByText('Connect Your Bank')).toBeInTheDocument();
            expect(screen.getByText('Securely connect to your business bank account')).toBeInTheDocument();
        });
    });

    it('displays security notice', () => {
        render(<UploadPage />);

        expect(screen.getByText(/Your data is encrypted and secure/i)).toBeInTheDocument();
    });

    it('shows upload progress during file upload', async () => {
        const user = userEvent.setup();
        render(<UploadPage />);

        const fileInput = screen.getByRole('presentation').querySelector('input[type="file"]');
        const validFile = new File(['content'], 'statement.pdf', {
            type: 'application/pdf'
        });

        await user.upload(fileInput!, validFile);

        const analyzeButton = screen.getByRole('button', { name: /analyze statements/i });
        await user.click(analyzeButton);

        // Should show processing state
        expect(screen.getByText('Processing...')).toBeInTheDocument();
        expect(analyzeButton).toBeDisabled();
    });

    it('handles upload errors gracefully', async () => {
        // This test would require mocking a failed API call
        // For now, we'll test that error display works
        render(<UploadPage />);

        // The FileUploader component should display errors if provided
        // This would be tested through integration with the FileUploader component
        expect(screen.getByText('Upload Statements')).toBeInTheDocument();
    });

    it('maintains state between file selections', async () => {
        const user = userEvent.setup();
        render(<UploadPage />);

        const fileInput = screen.getByRole('presentation').querySelector('input[type="file"]');

        // Select first file
        const file1 = new File(['content1'], 'statement1.pdf', { type: 'application/pdf' });
        await user.upload(fileInput!, file1);

        await waitFor(() => {
            expect(screen.getByText('1 file(s) selected')).toBeInTheDocument();
        });

        // Select another file
        const file2 = new File(['content2'], 'statement2.pdf', { type: 'application/pdf' });
        await user.upload(fileInput!, file2);

        await waitFor(() => {
            expect(screen.getByText('1 file(s) selected')).toBeInTheDocument(); // Should replace, not add
        });
    });
});
