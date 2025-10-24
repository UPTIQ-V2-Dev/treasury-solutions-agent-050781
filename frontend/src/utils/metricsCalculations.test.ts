import { describe, it, expect } from 'vitest';
import {
    calculateMetrics,
    calculateCashFlow,
    calculateLiquidity,
    calculateCategoryBreakdown,
    formatCurrency,
    formatPercentage,
    formatTrend
} from './metricsCalculations';
import type { Transaction } from '@/types/analysis';

const mockTransactions: Transaction[] = [
    {
        id: 'txn_001',
        date: '2024-10-20',
        description: 'PAYROLL DEPOSIT',
        amount: 45000.0,
        type: 'ach',
        category: 'payroll',
        counterparty: 'ABC Corp Payroll',
        balanceAfter: 245000.0,
        confidence: 0.95
    },
    {
        id: 'txn_002',
        date: '2024-10-19',
        description: 'ACH VENDOR PAYMENT',
        amount: -12500.0,
        type: 'ach',
        category: 'vendor_payments',
        counterparty: 'XYZ Supplies Inc',
        balanceAfter: 200000.0,
        confidence: 0.92
    },
    {
        id: 'txn_003',
        date: '2024-10-18',
        description: 'MERCHANT DEPOSIT',
        amount: 8750.0,
        type: 'card',
        category: 'merchant_deposits',
        counterparty: 'Card Processing',
        balanceAfter: 212500.0,
        confidence: 0.88
    }
];

describe('Metrics Calculations', () => {
    describe('calculateMetrics', () => {
        it('calculates financial metrics correctly', () => {
            const period = { startDate: '2024-10-01', endDate: '2024-10-31' };
            const result = calculateMetrics(mockTransactions, period);

            expect(result.totalBalance).toBe(212500.0); // Last transaction balance
            expect(result.monthlyInflow).toBe(53750.0); // 45000 + 8750
            expect(result.monthlyOutflow).toBe(12500.0); // abs(-12500)
            expect(result.averageBalance).toBeCloseTo(219166.67, 2); // Average of all balances
            expect(result.liquidityRatio).toBeCloseTo(17.0, 1); // 212500 / 12500
            expect(result.transactionCount).toBe(3);
        });

        it('handles empty transactions array', () => {
            const period = { startDate: '2024-10-01', endDate: '2024-10-31' };
            const result = calculateMetrics([], period);

            expect(result.totalBalance).toBe(0);
            expect(result.monthlyInflow).toBe(0);
            expect(result.monthlyOutflow).toBe(0);
            expect(result.averageBalance).toBe(0);
            expect(result.liquidityRatio).toBe(0);
            expect(result.transactionCount).toBe(0);
        });

        it('handles zero outflow correctly', () => {
            const inflowOnlyTransactions = [
                {
                    ...mockTransactions[0],
                    amount: 10000
                }
            ];
            const period = { startDate: '2024-10-01', endDate: '2024-10-31' };
            const result = calculateMetrics(inflowOnlyTransactions, period);

            expect(result.liquidityRatio).toBe(245000.0); // balance / 1 (when outflow is 0)
        });
    });

    describe('calculateCashFlow', () => {
        it('groups transactions by date correctly', () => {
            const result = calculateCashFlow(mockTransactions);

            expect(result).toHaveLength(3);

            const oct20Flow = result.find(flow => flow.date === '2024-10-20');
            expect(oct20Flow).toEqual({
                date: '2024-10-20',
                inflow: 45000.0,
                outflow: 0,
                netFlow: 45000.0,
                balance: 245000.0
            });

            const oct19Flow = result.find(flow => flow.date === '2024-10-19');
            expect(oct19Flow).toEqual({
                date: '2024-10-19',
                inflow: 0,
                outflow: 12500.0,
                netFlow: -12500.0,
                balance: 200000.0
            });
        });

        it('sorts results by date ascending', () => {
            const result = calculateCashFlow(mockTransactions);

            expect(result[0].date).toBe('2024-10-18');
            expect(result[1].date).toBe('2024-10-19');
            expect(result[2].date).toBe('2024-10-20');
        });

        it('handles empty array', () => {
            const result = calculateCashFlow([]);
            expect(result).toEqual([]);
        });
    });

    describe('calculateLiquidity', () => {
        it('calculates utilization ratios correctly', () => {
            const result = calculateLiquidity(mockTransactions);

            expect(result).toHaveLength(3);
            expect(result[0].date).toBe('2024-10-18');
            expect(result[0].balance).toBe(212500.0);
            expect(result[0].utilization).toBeCloseTo(0.708, 3); // 212500 / 300000
        });

        it('caps utilization at 1.0', () => {
            const highBalanceTransaction = [
                {
                    ...mockTransactions[0],
                    balanceAfter: 400000.0
                }
            ];

            const result = calculateLiquidity(highBalanceTransaction);
            expect(result[0].utilization).toBe(1.0);
        });

        it('floors utilization at 0', () => {
            const negativeBalanceTransaction = [
                {
                    ...mockTransactions[0],
                    balanceAfter: -50000.0
                }
            ];

            const result = calculateLiquidity(negativeBalanceTransaction);
            expect(result[0].utilization).toBe(0);
        });
    });

    describe('calculateCategoryBreakdown', () => {
        it('groups and calculates category totals correctly', () => {
            const result = calculateCategoryBreakdown(mockTransactions);

            expect(result).toHaveLength(3);

            const payrollCategory = result.find(cat => cat.category === 'payroll');
            expect(payrollCategory).toEqual({
                category: 'payroll',
                amount: 45000.0,
                percentage: expect.any(Number),
                transactionCount: 1,
                color: expect.any(String)
            });

            const vendorCategory = result.find(cat => cat.category === 'vendor_payments');
            expect(vendorCategory?.amount).toBe(12500.0);
            expect(vendorCategory?.transactionCount).toBe(1);
        });

        it('calculates percentages correctly', () => {
            const result = calculateCategoryBreakdown(mockTransactions);

            const payrollCategory = result.find(cat => cat.category === 'payroll');
            expect(payrollCategory?.percentage).toBeCloseTo(67.92, 2); // (45000/66250)*100
        });

        it('sorts categories by amount descending', () => {
            const result = calculateCategoryBreakdown(mockTransactions);

            expect(result[0].category).toBe('payroll'); // Highest amount
            expect(result[1].category).toBe('vendor_payments'); // Second highest
            expect(result[2].category).toBe('merchant_deposits'); // Lowest
        });

        it('assigns colors cyclically', () => {
            const result = calculateCategoryBreakdown(mockTransactions);

            expect(result[0].color).toBe('#10b981');
            expect(result[1].color).toBe('#3b82f6');
            expect(result[2].color).toBe('#8b5cf6');
        });
    });

    describe('Formatting functions', () => {
        describe('formatCurrency', () => {
            it('formats positive amounts correctly', () => {
                expect(formatCurrency(1234.56)).toBe('$1,235');
                expect(formatCurrency(1000000)).toBe('$1,000,000');
            });

            it('formats negative amounts correctly', () => {
                expect(formatCurrency(-1234.56)).toBe('-$1,235');
            });

            it('formats zero correctly', () => {
                expect(formatCurrency(0)).toBe('$0');
            });
        });

        describe('formatPercentage', () => {
            it('formats percentages with one decimal place', () => {
                expect(formatPercentage(12.345)).toBe('12.3%');
                expect(formatPercentage(100)).toBe('100.0%');
                expect(formatPercentage(0)).toBe('0.0%');
            });
        });

        describe('formatTrend', () => {
            it('calculates positive trend correctly', () => {
                const result = formatTrend(120, 100);
                expect(result.change).toBe('+20.0%');
                expect(result.trend).toBe('up');
            });

            it('calculates negative trend correctly', () => {
                const result = formatTrend(80, 100);
                expect(result.change).toBe('-20.0%');
                expect(result.trend).toBe('down');
            });

            it('handles zero change', () => {
                const result = formatTrend(100, 100);
                expect(result.change).toBe('0.0%');
                expect(result.trend).toBe('neutral');
            });

            it('handles zero previous value', () => {
                const result = formatTrend(100, 0);
                expect(result.change).toBe('0%');
                expect(result.trend).toBe('neutral');
            });
        });
    });
});
