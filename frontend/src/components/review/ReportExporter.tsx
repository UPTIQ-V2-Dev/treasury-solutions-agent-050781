import { useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { Download, FileText, Table, Palette, Mail } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Checkbox } from '@/components/ui/checkbox';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
    DialogTrigger
} from '@/components/ui/dialog';
import { exportReport, shareReport } from '@/services/reports';
import type { Report, ReportFormat, ReportExportRequest, ShareRequest } from '@/types/reports';
import { toast } from 'sonner';

interface ReportExporterProps {
    report: Report;
}

export const ReportExporter = ({ report }: ReportExporterProps) => {
    const [selectedFormat, setSelectedFormat] = useState<ReportFormat>('pdf');
    const [selectedSections, setSelectedSections] = useState<string[]>(report.sections.map(s => s.id));
    const [customBranding, setCustomBranding] = useState({
        companyName: '',
        primaryColor: '#3b82f6',
        secondaryColor: '#64748b'
    });

    // Share modal state
    const [shareOpen, setShareOpen] = useState(false);
    const [shareData, setShareData] = useState({
        recipients: [''],
        subject: `Treasury Analysis Report - ${report.clientInfo?.name || 'Business'}`,
        message: 'Please find attached your comprehensive treasury analysis report with recommendations.',
        includeAttachment: true,
        attachmentFormat: 'pdf' as ReportFormat
    });

    const exportMutation = useMutation({
        mutationFn: exportReport,
        onSuccess: data => {
            toast.success('Report exported successfully');
            // In a real app, this would trigger a download
            window.open(data.downloadUrl, '_blank');
        },
        onError: (error: any) => {
            toast.error(error.response?.data?.message || 'Failed to export report');
        }
    });

    const shareMutation = useMutation({
        mutationFn: shareReport,
        onSuccess: data => {
            toast.success(data.message);
            setShareOpen(false);
        },
        onError: (error: any) => {
            toast.error(error.response?.data?.message || 'Failed to share report');
        }
    });

    const handleExport = () => {
        const exportRequest: ReportExportRequest = {
            reportId: report.id,
            format: selectedFormat,
            includeSections: selectedSections,
            customBranding: customBranding.companyName
                ? {
                      companyName: customBranding.companyName,
                      colors: {
                          primary: customBranding.primaryColor,
                          secondary: customBranding.secondaryColor
                      }
                  }
                : undefined
        };

        exportMutation.mutate(exportRequest);
    };

    const handleShare = () => {
        const validRecipients = shareData.recipients.filter(email => email.trim() !== '');
        if (validRecipients.length === 0) {
            toast.error('Please add at least one recipient email address');
            return;
        }

        const shareRequest: ShareRequest = {
            reportId: report.id,
            recipients: validRecipients,
            subject: shareData.subject,
            message: shareData.message,
            includeAttachment: shareData.includeAttachment,
            attachmentFormat: shareData.attachmentFormat
        };

        shareMutation.mutate(shareRequest);
    };

    const addRecipient = () => {
        setShareData(prev => ({
            ...prev,
            recipients: [...prev.recipients, '']
        }));
    };

    const updateRecipient = (index: number, email: string) => {
        setShareData(prev => ({
            ...prev,
            recipients: prev.recipients.map((r, i) => (i === index ? email : r))
        }));
    };

    const removeRecipient = (index: number) => {
        setShareData(prev => ({
            ...prev,
            recipients: prev.recipients.filter((_, i) => i !== index)
        }));
    };

    const formatOptions = [
        { value: 'pdf', label: 'PDF Document', icon: FileText, description: 'Professional PDF report' },
        { value: 'html', label: 'HTML Report', icon: FileText, description: 'Interactive web format' },
        { value: 'excel', label: 'Excel Workbook', icon: Table, description: 'Spreadsheet with data' }
    ];

    return (
        <div className='space-y-6'>
            <Card>
                <CardHeader>
                    <CardTitle className='flex items-center gap-2'>
                        <Download className='h-5 w-5' />
                        Export Report
                    </CardTitle>
                    <p className='text-sm text-muted-foreground'>Generate and download your treasury analysis report</p>
                </CardHeader>
                <CardContent className='space-y-4'>
                    <div className='space-y-2'>
                        <Label>Export Format</Label>
                        <Select
                            value={selectedFormat}
                            onValueChange={(value: ReportFormat) => setSelectedFormat(value)}
                        >
                            <SelectTrigger>
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                                {formatOptions.map(option => {
                                    const Icon = option.icon;
                                    return (
                                        <SelectItem
                                            key={option.value}
                                            value={option.value}
                                        >
                                            <div className='flex items-center gap-2'>
                                                <Icon className='h-4 w-4' />
                                                <div>
                                                    <div className='font-medium'>{option.label}</div>
                                                    <div className='text-xs text-muted-foreground'>
                                                        {option.description}
                                                    </div>
                                                </div>
                                            </div>
                                        </SelectItem>
                                    );
                                })}
                            </SelectContent>
                        </Select>
                    </div>

                    <div className='space-y-2'>
                        <Label>Include Sections</Label>
                        <div className='space-y-2 max-h-40 overflow-y-auto'>
                            {report.sections.map(section => (
                                <div
                                    key={section.id}
                                    className='flex items-center space-x-2'
                                >
                                    <Checkbox
                                        id={section.id}
                                        checked={selectedSections.includes(section.id)}
                                        onCheckedChange={checked => {
                                            if (checked) {
                                                setSelectedSections(prev => [...prev, section.id]);
                                            } else {
                                                setSelectedSections(prev => prev.filter(id => id !== section.id));
                                            }
                                        }}
                                    />
                                    <Label
                                        htmlFor={section.id}
                                        className='text-sm'
                                    >
                                        {section.title}
                                    </Label>
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className='space-y-3 p-3 border rounded-lg bg-muted/50'>
                        <div className='flex items-center gap-2'>
                            <Palette className='h-4 w-4' />
                            <Label className='font-medium'>Custom Branding (Optional)</Label>
                        </div>
                        <div className='grid grid-cols-1 md:grid-cols-3 gap-3'>
                            <div className='space-y-1'>
                                <Label
                                    htmlFor='companyName'
                                    className='text-xs'
                                >
                                    Company Name
                                </Label>
                                <Input
                                    id='companyName'
                                    placeholder='Your Company'
                                    value={customBranding.companyName}
                                    onChange={e =>
                                        setCustomBranding(prev => ({
                                            ...prev,
                                            companyName: e.target.value
                                        }))
                                    }
                                />
                            </div>
                            <div className='space-y-1'>
                                <Label
                                    htmlFor='primaryColor'
                                    className='text-xs'
                                >
                                    Primary Color
                                </Label>
                                <Input
                                    id='primaryColor'
                                    type='color'
                                    value={customBranding.primaryColor}
                                    onChange={e =>
                                        setCustomBranding(prev => ({
                                            ...prev,
                                            primaryColor: e.target.value
                                        }))
                                    }
                                />
                            </div>
                            <div className='space-y-1'>
                                <Label
                                    htmlFor='secondaryColor'
                                    className='text-xs'
                                >
                                    Secondary Color
                                </Label>
                                <Input
                                    id='secondaryColor'
                                    type='color'
                                    value={customBranding.secondaryColor}
                                    onChange={e =>
                                        setCustomBranding(prev => ({
                                            ...prev,
                                            secondaryColor: e.target.value
                                        }))
                                    }
                                />
                            </div>
                        </div>
                    </div>

                    <div className='flex items-center gap-2 pt-4'>
                        <Button
                            onClick={handleExport}
                            disabled={exportMutation.isPending || selectedSections.length === 0}
                            className='flex-1'
                        >
                            <Download className='h-4 w-4 mr-2' />
                            {exportMutation.isPending ? 'Generating...' : `Export as ${selectedFormat.toUpperCase()}`}
                        </Button>

                        <Dialog
                            open={shareOpen}
                            onOpenChange={setShareOpen}
                        >
                            <DialogTrigger asChild>
                                <Button variant='outline'>
                                    <Mail className='h-4 w-4 mr-2' />
                                    Share
                                </Button>
                            </DialogTrigger>
                            <DialogContent className='max-w-2xl'>
                                <DialogHeader>
                                    <DialogTitle>Share Report</DialogTitle>
                                    <DialogDescription>
                                        Send the treasury analysis report to clients or stakeholders
                                    </DialogDescription>
                                </DialogHeader>

                                <div className='space-y-4 mt-4'>
                                    <div className='space-y-2'>
                                        <Label>Recipients</Label>
                                        {shareData.recipients.map((recipient, index) => (
                                            <div
                                                key={index}
                                                className='flex items-center gap-2'
                                            >
                                                <Input
                                                    type='email'
                                                    placeholder='email@example.com'
                                                    value={recipient}
                                                    onChange={e => updateRecipient(index, e.target.value)}
                                                />
                                                {shareData.recipients.length > 1 && (
                                                    <Button
                                                        variant='outline'
                                                        size='sm'
                                                        onClick={() => removeRecipient(index)}
                                                    >
                                                        Remove
                                                    </Button>
                                                )}
                                            </div>
                                        ))}
                                        <Button
                                            variant='outline'
                                            size='sm'
                                            onClick={addRecipient}
                                        >
                                            Add Recipient
                                        </Button>
                                    </div>

                                    <div className='space-y-2'>
                                        <Label htmlFor='subject'>Subject</Label>
                                        <Input
                                            id='subject'
                                            value={shareData.subject}
                                            onChange={e =>
                                                setShareData(prev => ({
                                                    ...prev,
                                                    subject: e.target.value
                                                }))
                                            }
                                        />
                                    </div>

                                    <div className='space-y-2'>
                                        <Label htmlFor='message'>Message</Label>
                                        <Textarea
                                            id='message'
                                            rows={3}
                                            value={shareData.message}
                                            onChange={e =>
                                                setShareData(prev => ({
                                                    ...prev,
                                                    message: e.target.value
                                                }))
                                            }
                                        />
                                    </div>

                                    <div className='flex items-center space-x-2'>
                                        <Checkbox
                                            id='includeAttachment'
                                            checked={shareData.includeAttachment}
                                            onCheckedChange={checked =>
                                                setShareData(prev => ({
                                                    ...prev,
                                                    includeAttachment: !!checked
                                                }))
                                            }
                                        />
                                        <Label htmlFor='includeAttachment'>Include report as attachment</Label>
                                    </div>

                                    {shareData.includeAttachment && (
                                        <div className='space-y-2'>
                                            <Label>Attachment Format</Label>
                                            <Select
                                                value={shareData.attachmentFormat}
                                                onValueChange={(value: ReportFormat) =>
                                                    setShareData(prev => ({
                                                        ...prev,
                                                        attachmentFormat: value
                                                    }))
                                                }
                                            >
                                                <SelectTrigger>
                                                    <SelectValue />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    {formatOptions.map(option => (
                                                        <SelectItem
                                                            key={option.value}
                                                            value={option.value}
                                                        >
                                                            {option.label}
                                                        </SelectItem>
                                                    ))}
                                                </SelectContent>
                                            </Select>
                                        </div>
                                    )}

                                    <div className='flex justify-end gap-2 pt-4'>
                                        <Button
                                            variant='outline'
                                            onClick={() => setShareOpen(false)}
                                        >
                                            Cancel
                                        </Button>
                                        <Button
                                            onClick={handleShare}
                                            disabled={shareMutation.isPending}
                                        >
                                            {shareMutation.isPending ? 'Sending...' : 'Send Report'}
                                        </Button>
                                    </div>
                                </div>
                            </DialogContent>
                        </Dialog>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
};
