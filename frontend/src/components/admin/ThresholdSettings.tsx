import { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Settings, Save, RotateCcw } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { updateAdminConfig } from '@/services/admin';
import type { ThresholdConfig, AdminConfig } from '@/types/admin';
import { toast } from 'sonner';

interface ThresholdSettingsProps {
    config: AdminConfig;
    isLoading?: boolean;
}

export const ThresholdSettings = ({ config, isLoading }: ThresholdSettingsProps) => {
    const [thresholds, setThresholds] = useState<ThresholdConfig[]>(config.thresholds || []);
    const [hasChanges, setHasChanges] = useState(false);
    const queryClient = useQueryClient();

    const updateMutation = useMutation({
        mutationFn: updateAdminConfig,
        onSuccess: () => {
            toast.success('Threshold settings updated successfully');
            setHasChanges(false);
            queryClient.invalidateQueries({ queryKey: ['admin-config'] });
        },
        onError: (error: any) => {
            toast.error(error.response?.data?.message || 'Failed to update settings');
        }
    });

    const handleThresholdChange = (index: number, field: keyof ThresholdConfig, value: any) => {
        const newThresholds = [...thresholds];
        newThresholds[index] = {
            ...newThresholds[index],
            [field]: field === 'value' ? parseFloat(value) || 0 : value
        };
        setThresholds(newThresholds);
        setHasChanges(true);
    };

    const handleSave = () => {
        updateMutation.mutate({
            thresholds
        });
    };

    const handleReset = () => {
        setThresholds(config.thresholds || []);
        setHasChanges(false);
    };

    const getCategoryColor = (category: ThresholdConfig['category']) => {
        const colors = {
            liquidity: 'bg-blue-100 text-blue-800',
            risk: 'bg-red-100 text-red-800',
            recommendation: 'bg-green-100 text-green-800'
        };
        return colors[category];
    };

    const formatValue = (value: number, unit: string) => {
        if (unit === 'USD') {
            return new Intl.NumberFormat('en-US', {
                style: 'currency',
                currency: 'USD',
                minimumFractionDigits: 0,
                maximumFractionDigits: 0
            }).format(value);
        }
        if (unit === 'ratio') {
            return `${(value * 100).toFixed(1)}%`;
        }
        return `${value} ${unit}`;
    };

    if (isLoading) {
        return (
            <Card>
                <CardHeader>
                    <CardTitle className='flex items-center gap-2'>
                        <Settings className='h-5 w-5' />
                        Threshold Configuration
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    <div className='space-y-4'>
                        {Array.from({ length: 3 }).map((_, index) => (
                            <div
                                key={index}
                                className='h-24 bg-muted rounded animate-pulse'
                            />
                        ))}
                    </div>
                </CardContent>
            </Card>
        );
    }

    return (
        <Card>
            <CardHeader>
                <div className='flex items-center justify-between'>
                    <CardTitle className='flex items-center gap-2'>
                        <Settings className='h-5 w-5' />
                        Threshold Configuration
                    </CardTitle>
                    {hasChanges && (
                        <div className='flex items-center gap-2'>
                            <Button
                                variant='outline'
                                size='sm'
                                onClick={handleReset}
                            >
                                <RotateCcw className='h-4 w-4 mr-2' />
                                Reset
                            </Button>
                            <Button
                                size='sm'
                                onClick={handleSave}
                                disabled={updateMutation.isPending}
                            >
                                <Save className='h-4 w-4 mr-2' />
                                {updateMutation.isPending ? 'Saving...' : 'Save Changes'}
                            </Button>
                        </div>
                    )}
                </div>
                <p className='text-sm text-muted-foreground'>
                    Configure thresholds that trigger recommendations and alerts
                </p>
            </CardHeader>
            <CardContent>
                <div className='space-y-6'>
                    {thresholds.map((threshold, index) => (
                        <div
                            key={threshold.id}
                            className='space-y-3'
                        >
                            <div className='flex items-center justify-between'>
                                <div className='space-y-1'>
                                    <div className='flex items-center gap-2'>
                                        <h4 className='font-medium'>{threshold.name}</h4>
                                        <Badge
                                            variant='outline'
                                            className={getCategoryColor(threshold.category)}
                                        >
                                            {threshold.category.charAt(0).toUpperCase() + threshold.category.slice(1)}
                                        </Badge>
                                    </div>
                                    <p className='text-sm text-muted-foreground'>{threshold.description}</p>
                                </div>
                                <div className='text-right'>
                                    <div className='text-lg font-semibold'>
                                        {formatValue(threshold.value, threshold.unit)}
                                    </div>
                                </div>
                            </div>

                            <div className='grid grid-cols-1 md:grid-cols-3 gap-4'>
                                <div className='space-y-1'>
                                    <Label htmlFor={`value-${threshold.id}`}>Value</Label>
                                    <Input
                                        id={`value-${threshold.id}`}
                                        type='number'
                                        step={threshold.unit === 'ratio' ? 0.01 : 1}
                                        min={0}
                                        value={threshold.value}
                                        onChange={e => handleThresholdChange(index, 'value', e.target.value)}
                                    />
                                </div>
                                <div className='space-y-1'>
                                    <Label htmlFor={`unit-${threshold.id}`}>Unit</Label>
                                    <Input
                                        id={`unit-${threshold.id}`}
                                        value={threshold.unit}
                                        onChange={e => handleThresholdChange(index, 'unit', e.target.value)}
                                    />
                                </div>
                                <div className='space-y-1'>
                                    <Label htmlFor={`description-${threshold.id}`}>Description</Label>
                                    <Input
                                        id={`description-${threshold.id}`}
                                        value={threshold.description}
                                        onChange={e => handleThresholdChange(index, 'description', e.target.value)}
                                    />
                                </div>
                            </div>

                            {index < thresholds.length - 1 && <Separator />}
                        </div>
                    ))}
                </div>
            </CardContent>
        </Card>
    );
};
