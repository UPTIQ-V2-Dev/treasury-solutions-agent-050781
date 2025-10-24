import { useState } from 'react';
import { ArrowUpDown, Filter } from 'lucide-react';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { formatCurrency, formatDate, formatLabel } from '@/utils/formatting';
import type { Transaction, TransactionCategory, TransactionType } from '@/types/analysis';

interface TransactionTableProps {
    transactions: Transaction[];
    showFilters?: boolean;
    maxRows?: number;
}

type SortField = 'date' | 'amount' | 'description' | 'category';
type SortOrder = 'asc' | 'desc';

const categoryColors: Record<TransactionCategory, string> = {
    payroll: 'bg-blue-100 text-blue-800',
    vendor_payments: 'bg-purple-100 text-purple-800',
    loan_payments: 'bg-red-100 text-red-800',
    taxes: 'bg-orange-100 text-orange-800',
    utilities: 'bg-green-100 text-green-800',
    merchant_deposits: 'bg-emerald-100 text-emerald-800',
    transfers: 'bg-gray-100 text-gray-800',
    fees: 'bg-yellow-100 text-yellow-800',
    other: 'bg-slate-100 text-slate-800'
};

export const TransactionTable = ({ transactions, showFilters = true, maxRows }: TransactionTableProps) => {
    const [sortField, setSortField] = useState<SortField>('date');
    const [sortOrder, setSortOrder] = useState<SortOrder>('desc');
    const [categoryFilter, setCategoryFilter] = useState<string>('all');
    const [typeFilter, setTypeFilter] = useState<string>('all');

    // Filter transactions
    const filteredTransactions = transactions.filter(transaction => {
        const categoryMatch = categoryFilter === 'all' || transaction.category === categoryFilter;
        const typeMatch = typeFilter === 'all' || transaction.type === typeFilter;
        return categoryMatch && typeMatch;
    });

    // Sort transactions
    const sortedTransactions = [...filteredTransactions].sort((a, b) => {
        let comparison = 0;

        switch (sortField) {
            case 'date':
                comparison = new Date(a.date).getTime() - new Date(b.date).getTime();
                break;
            case 'amount':
                comparison = Math.abs(a.amount) - Math.abs(b.amount);
                break;
            case 'description':
                comparison = a.description.localeCompare(b.description);
                break;
            case 'category':
                comparison = a.category.localeCompare(b.category);
                break;
            default:
                comparison = 0;
        }

        return sortOrder === 'asc' ? comparison : -comparison;
    });

    // Apply max rows limit
    const displayTransactions = maxRows ? sortedTransactions.slice(0, maxRows) : sortedTransactions;

    const handleSort = (field: SortField) => {
        if (sortField === field) {
            setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
        } else {
            setSortField(field);
            setSortOrder('desc');
        }
    };

    const getSortIcon = (field: SortField) => {
        if (sortField !== field) return <ArrowUpDown className='h-4 w-4' />;
        return <ArrowUpDown className={`h-4 w-4 ${sortOrder === 'desc' ? 'rotate-180' : ''} transition-transform`} />;
    };

    const getUniqueCategories = (): TransactionCategory[] => {
        const categories = new Set(transactions.map(t => t.category));
        return Array.from(categories).sort();
    };

    const getUniqueTypes = (): TransactionType[] => {
        const types = new Set(transactions.map(t => t.type));
        return Array.from(types).sort();
    };

    return (
        <div className='space-y-4'>
            {/* Filters */}
            {showFilters && (
                <div className='flex flex-wrap gap-4 items-center'>
                    <div className='flex items-center gap-2'>
                        <Filter className='h-4 w-4 text-muted-foreground' />
                        <span className='text-sm font-medium'>Filters:</span>
                    </div>

                    <Select
                        value={categoryFilter}
                        onValueChange={setCategoryFilter}
                    >
                        <SelectTrigger className='w-40'>
                            <SelectValue placeholder='Category' />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value='all'>All Categories</SelectItem>
                            {getUniqueCategories().map(category => (
                                <SelectItem
                                    key={category}
                                    value={category}
                                >
                                    {formatLabel(category)}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>

                    <Select
                        value={typeFilter}
                        onValueChange={setTypeFilter}
                    >
                        <SelectTrigger className='w-32'>
                            <SelectValue placeholder='Type' />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value='all'>All Types</SelectItem>
                            {getUniqueTypes().map(type => (
                                <SelectItem
                                    key={type}
                                    value={type}
                                >
                                    {formatLabel(type)}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>

                    <div className='text-sm text-muted-foreground'>
                        Showing {displayTransactions.length} of {transactions.length} transactions
                    </div>
                </div>
            )}

            {/* Table */}
            <div className='rounded-md border'>
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead className='w-24'>
                                <Button
                                    variant='ghost'
                                    size='sm'
                                    onClick={() => handleSort('date')}
                                    className='h-8 p-0 font-medium hover:bg-transparent'
                                >
                                    Date {getSortIcon('date')}
                                </Button>
                            </TableHead>
                            <TableHead>
                                <Button
                                    variant='ghost'
                                    size='sm'
                                    onClick={() => handleSort('description')}
                                    className='h-8 p-0 font-medium hover:bg-transparent'
                                >
                                    Description {getSortIcon('description')}
                                </Button>
                            </TableHead>
                            <TableHead className='w-32'>
                                <Button
                                    variant='ghost'
                                    size='sm'
                                    onClick={() => handleSort('category')}
                                    className='h-8 p-0 font-medium hover:bg-transparent'
                                >
                                    Category {getSortIcon('category')}
                                </Button>
                            </TableHead>
                            <TableHead className='w-24 text-right'>
                                <Button
                                    variant='ghost'
                                    size='sm'
                                    onClick={() => handleSort('amount')}
                                    className='h-8 p-0 font-medium hover:bg-transparent'
                                >
                                    Amount {getSortIcon('amount')}
                                </Button>
                            </TableHead>
                            <TableHead className='w-32 text-right'>Balance</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {displayTransactions.length === 0 ? (
                            <TableRow>
                                <TableCell
                                    colSpan={5}
                                    className='text-center text-muted-foreground py-8'
                                >
                                    No transactions match the current filters
                                </TableCell>
                            </TableRow>
                        ) : (
                            displayTransactions.map(transaction => (
                                <TableRow key={transaction.id}>
                                    <TableCell className='text-sm'>{formatDate(transaction.date, 'MMM dd')}</TableCell>
                                    <TableCell>
                                        <div className='space-y-1'>
                                            <div className='font-medium text-sm'>{transaction.description}</div>
                                            {transaction.counterparty && (
                                                <div className='text-xs text-muted-foreground'>
                                                    {transaction.counterparty}
                                                </div>
                                            )}
                                        </div>
                                    </TableCell>
                                    <TableCell>
                                        <Badge
                                            variant='secondary'
                                            className={categoryColors[transaction.category]}
                                        >
                                            {formatLabel(transaction.category)}
                                        </Badge>
                                    </TableCell>
                                    <TableCell
                                        className={`text-right font-medium ${
                                            transaction.amount >= 0 ? 'text-green-600' : 'text-red-600'
                                        }`}
                                    >
                                        {transaction.amount >= 0 ? '+' : ''}
                                        {formatCurrency(transaction.amount)}
                                    </TableCell>
                                    <TableCell className='text-right text-sm text-muted-foreground'>
                                        {formatCurrency(transaction.balanceAfter)}
                                    </TableCell>
                                </TableRow>
                            ))
                        )}
                    </TableBody>
                </Table>
            </div>

            {maxRows && sortedTransactions.length > maxRows && (
                <div className='text-center text-sm text-muted-foreground'>
                    Showing first {maxRows} transactions of {sortedTransactions.length} total
                </div>
            )}
        </div>
    );
};
