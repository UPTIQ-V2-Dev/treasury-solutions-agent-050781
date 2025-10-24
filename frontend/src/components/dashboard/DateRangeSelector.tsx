import { useState } from 'react';
import { CalendarIcon } from 'lucide-react';
import { format } from 'date-fns';
import { Button } from '@/components/ui/button';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { cn } from '@/lib/utils';
import type { DateRange } from '@/types/dashboard';

interface DateRangeSelectorProps {
    value: DateRange;
    onChange: (dateRange: DateRange) => void;
}

export const DateRangeSelector = ({ value, onChange }: DateRangeSelectorProps) => {
    const [isOpen, setIsOpen] = useState(false);
    const [selectedRange, setSelectedRange] = useState<{ from: Date; to?: Date }>({
        from: new Date(value.startDate),
        to: new Date(value.endDate)
    });

    const presetRanges = [
        {
            label: 'Last 7 days',
            getValue: () => {
                const end = new Date();
                const start = new Date();
                start.setDate(start.getDate() - 7);
                return { startDate: start.toISOString().split('T')[0], endDate: end.toISOString().split('T')[0] };
            }
        },
        {
            label: 'Last 30 days',
            getValue: () => {
                const end = new Date();
                const start = new Date();
                start.setDate(start.getDate() - 30);
                return { startDate: start.toISOString().split('T')[0], endDate: end.toISOString().split('T')[0] };
            }
        },
        {
            label: 'Last 90 days',
            getValue: () => {
                const end = new Date();
                const start = new Date();
                start.setDate(start.getDate() - 90);
                return { startDate: start.toISOString().split('T')[0], endDate: end.toISOString().split('T')[0] };
            }
        },
        {
            label: 'This month',
            getValue: () => {
                const now = new Date();
                const start = new Date(now.getFullYear(), now.getMonth(), 1);
                const end = new Date(now.getFullYear(), now.getMonth() + 1, 0);
                return { startDate: start.toISOString().split('T')[0], endDate: end.toISOString().split('T')[0] };
            }
        }
    ];

    const handlePresetChange = (preset: string) => {
        const range = presetRanges.find(p => p.label === preset);
        if (range) {
            onChange(range.getValue());
        }
    };

    const handleCustomRangeChange = (range: any) => {
        if (range?.from && range.to) {
            setSelectedRange(range);
            onChange({
                startDate: range.from.toISOString().split('T')[0],
                endDate: range.to.toISOString().split('T')[0]
            });
            setIsOpen(false);
        }
    };

    const formatDisplayDate = (dateRange: DateRange) => {
        const start = format(new Date(dateRange.startDate), 'MMM dd, yyyy');
        const end = format(new Date(dateRange.endDate), 'MMM dd, yyyy');
        return `${start} - ${end}`;
    };

    return (
        <div className='flex items-center gap-2'>
            <Select onValueChange={handlePresetChange}>
                <SelectTrigger className='w-32'>
                    <SelectValue placeholder='Quick select' />
                </SelectTrigger>
                <SelectContent>
                    {presetRanges.map(preset => (
                        <SelectItem
                            key={preset.label}
                            value={preset.label}
                        >
                            {preset.label}
                        </SelectItem>
                    ))}
                </SelectContent>
            </Select>

            <Popover
                open={isOpen}
                onOpenChange={setIsOpen}
            >
                <PopoverTrigger asChild>
                    <Button
                        variant='outline'
                        className={cn(
                            'w-[280px] justify-start text-left font-normal',
                            !value && 'text-muted-foreground'
                        )}
                    >
                        <CalendarIcon className='mr-2 h-4 w-4' />
                        {value ? formatDisplayDate(value) : <span>Pick a date range</span>}
                    </Button>
                </PopoverTrigger>
                <PopoverContent
                    className='w-auto p-0'
                    align='start'
                >
                    <Calendar
                        initialFocus
                        mode='range'
                        defaultMonth={selectedRange.from}
                        selected={selectedRange}
                        onSelect={handleCustomRangeChange}
                        numberOfMonths={2}
                    />
                </PopoverContent>
            </Popover>
        </div>
    );
};
