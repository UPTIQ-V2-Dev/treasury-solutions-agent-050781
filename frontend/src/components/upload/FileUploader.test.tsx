import { describe, it, expect, vi } from 'vitest';
import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { render } from '@/test-utils';
import { FileUploader } from './FileUploader';

const mockOnFilesSelected = vi.fn();

describe('FileUploader', () => {
    beforeEach(() => {
        mockOnFilesSelected.mockClear();
    });

    it('renders file upload area correctly', () => {
        render(<FileUploader onFilesSelected={mockOnFilesSelected} />);

        expect(screen.getByText('Upload Bank Statements')).toBeInTheDocument();
        expect(screen.getByText('Drag and drop your files here, or click to select')).toBeInTheDocument();
        expect(screen.getByText('Supports PDF, CSV, and Excel files up to 10MB each')).toBeInTheDocument();
    });

    it('validates file types correctly', async () => {
        const user = userEvent.setup();
        render(<FileUploader onFilesSelected={mockOnFilesSelected} />);

        const fileInput = screen.getByRole('presentation').querySelector('input[type="file"]');
        const invalidFile = new File(['content'], 'test.txt', { type: 'text/plain' });

        await user.upload(fileInput!, invalidFile);

        await waitFor(() => {
            expect(screen.getByText(/File type not supported/i)).toBeInTheDocument();
        });

        expect(mockOnFilesSelected).not.toHaveBeenCalled();
    });

    it('validates file size correctly', async () => {
        const user = userEvent.setup();
        render(<FileUploader onFilesSelected={mockOnFilesSelected} />);

        const fileInput = screen.getByRole('presentation').querySelector('input[type="file"]');
        // Create a file that's too large (15MB)
        const largeFile = new File(['x'.repeat(15 * 1024 * 1024)], 'large.pdf', {
            type: 'application/pdf'
        });

        await user.upload(fileInput!, largeFile);

        await waitFor(() => {
            expect(screen.getByText(/File size too large/i)).toBeInTheDocument();
        });

        expect(mockOnFilesSelected).not.toHaveBeenCalled();
    });

    it('accepts valid files and calls onFilesSelected', async () => {
        const user = userEvent.setup();
        render(<FileUploader onFilesSelected={mockOnFilesSelected} />);

        const fileInput = screen.getByRole('presentation').querySelector('input[type="file"]');
        const validFile = new File(['content'], 'statement.pdf', {
            type: 'application/pdf'
        });

        await user.upload(fileInput!, validFile);

        await waitFor(() => {
            expect(mockOnFilesSelected).toHaveBeenCalledWith(
                expect.arrayContaining([
                    expect.objectContaining({
                        name: 'statement.pdf',
                        type: 'application/pdf'
                    })
                ])
            );
        });
    });

    it('displays upload progress when uploading', () => {
        render(
            <FileUploader
                onFilesSelected={mockOnFilesSelected}
                isUploading={true}
                progress={50}
            />
        );

        expect(screen.getByText('Uploading files...')).toBeInTheDocument();
        expect(screen.getByText('50%')).toBeInTheDocument();
        expect(screen.getByRole('progressbar')).toBeInTheDocument();
    });

    it('displays error message when provided', () => {
        const errorMessage = 'Upload failed. Please try again.';
        render(
            <FileUploader
                onFilesSelected={mockOnFilesSelected}
                error={errorMessage}
            />
        );

        expect(screen.getByText(errorMessage)).toBeInTheDocument();
    });

    it('allows removing selected files', async () => {
        const user = userEvent.setup();
        render(<FileUploader onFilesSelected={mockOnFilesSelected} />);

        const fileInput = screen.getByRole('presentation').querySelector('input[type="file"]');
        const validFile = new File(['content'], 'statement.pdf', {
            type: 'application/pdf'
        });

        await user.upload(fileInput!, validFile);

        await waitFor(() => {
            expect(screen.getByText('statement.pdf')).toBeInTheDocument();
        });

        // Click remove button
        const removeButton = screen.getByRole('button', { name: /remove/i });
        await user.click(removeButton);

        // Should call onFilesSelected with empty array
        expect(mockOnFilesSelected).toHaveBeenLastCalledWith([]);
    });

    it('validates maximum file count', async () => {
        const user = userEvent.setup();
        render(<FileUploader onFilesSelected={mockOnFilesSelected} />);

        const fileInput = screen.getByRole('presentation').querySelector('input[type="file"]');
        // Create 11 files (exceeding the limit of 10)
        const files = Array.from(
            { length: 11 },
            (_, i) => new File(['content'], `file${i}.pdf`, { type: 'application/pdf' })
        );

        await user.upload(fileInput!, files);

        await waitFor(() => {
            expect(screen.getByText(/Too many files/i)).toBeInTheDocument();
        });

        expect(mockOnFilesSelected).not.toHaveBeenCalled();
    });

    it('clears all files when Clear All is clicked', async () => {
        const user = userEvent.setup();
        render(<FileUploader onFilesSelected={mockOnFilesSelected} />);

        const fileInput = screen.getByRole('presentation').querySelector('input[type="file"]');
        const validFile = new File(['content'], 'statement.pdf', {
            type: 'application/pdf'
        });

        await user.upload(fileInput!, validFile);

        await waitFor(() => {
            expect(screen.getByText('statement.pdf')).toBeInTheDocument();
        });

        const clearAllButton = screen.getByRole('button', { name: /clear all/i });
        await user.click(clearAllButton);

        expect(mockOnFilesSelected).toHaveBeenLastCalledWith([]);
    });
});
