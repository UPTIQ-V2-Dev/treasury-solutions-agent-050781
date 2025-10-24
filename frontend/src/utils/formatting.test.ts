import { describe, it, expect } from 'vitest';
import {
    formatCurrency,
    formatPercentage,
    formatNumber,
    formatDate,
    formatTransactionAmount,
    formatLabel,
    toTitleCase
} from './formatting';

describe('formatting utils', () => {
    describe('formatCurrency', () => {
        it('formats positive amounts correctly', () => {
            expect(formatCurrency(1234.56)).toBe('$1,234.56');
            expect(formatCurrency(1000)).toBe('$1,000.00');
            expect(formatCurrency(0)).toBe('$0.00');
        });

        it('formats negative amounts correctly', () => {
            expect(formatCurrency(-1234.56)).toBe('-$1,234.56');
            expect(formatCurrency(-1000)).toBe('-$1,000.00');
        });

        it('respects showSign option', () => {
            expect(formatCurrency(1234.56, { showSign: true })).toBe('+$1,234.56');
            expect(formatCurrency(-1234.56, { showSign: true })).toBe('-$1,234.56');
        });

        it('handles different currency options', () => {
            expect(formatCurrency(1000, { currency: 'EUR' })).toBe('€1,000.00');
            expect(formatCurrency(1000, { minimumFractionDigits: 0 })).toBe('$1,000');
        });
    });

    describe('formatPercentage', () => {
        it('formats percentages correctly', () => {
            expect(formatPercentage(25.5)).toBe('25.5%');
            expect(formatPercentage(100)).toBe('100.0%');
            expect(formatPercentage(0)).toBe('0.0%');
        });

        it('formats negative percentages', () => {
            expect(formatPercentage(-15.3)).toBe('-15.3%');
        });

        it('respects precision option', () => {
            expect(formatPercentage(25.567, { minimumFractionDigits: 2 })).toBe('25.57%');
            expect(formatPercentage(25, { minimumFractionDigits: 0 })).toBe('25%');
        });

        it('respects showSign option', () => {
            expect(formatPercentage(25.5, { showSign: true })).toBe('+25.5%');
            expect(formatPercentage(-25.5, { showSign: true })).toBe('-25.5%');
            expect(formatPercentage(0, { showSign: true })).toBe('0.0%');
        });
    });

    describe('formatNumber', () => {
        it('formats large numbers with suffixes', () => {
            expect(formatNumber(1000)).toBe('1.0K');
            expect(formatNumber(1500)).toBe('1.5K');
            expect(formatNumber(1000000)).toBe('1.0M');
            expect(formatNumber(2500000)).toBe('2.5M');
            expect(formatNumber(1000000000)).toBe('1.0B');
        });

        it('formats small numbers without suffixes', () => {
            expect(formatNumber(500)).toBe('500.0');
            expect(formatNumber(999)).toBe('999.0');
        });

        it('handles zero correctly', () => {
            expect(formatNumber(0)).toBe('0');
            expect(formatNumber(0, { currency: true })).toBe('$0');
        });

        it('formats negative numbers', () => {
            expect(formatNumber(-1500)).toBe('-1.5K');
            expect(formatNumber(-1000000)).toBe('-1.0M');
        });

        it('respects precision option', () => {
            expect(formatNumber(1234, { precision: 0 })).toBe('1K');
            expect(formatNumber(1567, { precision: 2 })).toBe('1.57K');
        });

        it('adds currency prefix when requested', () => {
            expect(formatNumber(1500, { currency: true })).toBe('$1.5K');
            expect(formatNumber(1000000, { currency: true })).toBe('$1.0M');
        });
    });

    describe('formatDate', () => {
        it('formats date strings correctly', () => {
            expect(formatDate('2024-10-20')).toBe('Oct 20, 2024');
            expect(formatDate('2024-01-01')).toBe('Jan 01, 2024');
        });

        it('formats Date objects correctly', () => {
            const date = new Date('2024-10-20T10:30:00Z');
            expect(formatDate(date)).toBe('Oct 20, 2024');
        });

        it('respects custom format strings', () => {
            expect(formatDate('2024-10-20', 'yyyy-MM-dd')).toBe('2024-10-20');
            expect(formatDate('2024-10-20', 'MMM dd')).toBe('Oct 20');
        });

        it('handles invalid dates gracefully', () => {
            expect(formatDate('invalid-date')).toBe('Invalid Date');
            expect(formatDate('')).toBe('Invalid Date');
        });
    });

    describe('formatTransactionAmount', () => {
        it('formats positive amounts correctly', () => {
            const result = formatTransactionAmount(1234.56);
            expect(result.formatted).toBe('+$1,234.56');
            expect(result.className).toBe('text-green-600');
            expect(result.isPositive).toBe(true);
        });

        it('formats negative amounts correctly', () => {
            const result = formatTransactionAmount(-1234.56);
            expect(result.formatted).toBe('-$1,234.56');
            expect(result.className).toBe('text-red-600');
            expect(result.isPositive).toBe(false);
        });

        it('handles zero correctly', () => {
            const result = formatTransactionAmount(0);
            expect(result.formatted).toBe('+$0.00');
            expect(result.className).toBe('text-green-600');
            expect(result.isPositive).toBe(true);
        });
    });

    describe('toTitleCase', () => {
        it('converts strings to title case', () => {
            expect(toTitleCase('hello world')).toBe('Hello World');
            expect(toTitleCase('TREASURY SOLUTIONS')).toBe('Treasury Solutions');
            expect(toTitleCase('mixed CaSe TexT')).toBe('Mixed Case Text');
        });

        it('handles empty strings', () => {
            expect(toTitleCase('')).toBe('');
        });

        it('handles single words', () => {
            expect(toTitleCase('hello')).toBe('Hello');
            expect(toTitleCase('WORLD')).toBe('World');
        });
    });

    describe('formatLabel', () => {
        it('converts snake_case to Title Case', () => {
            expect(formatLabel('vendor_payments')).toBe('Vendor Payments');
            expect(formatLabel('merchant_deposits')).toBe('Merchant Deposits');
        });

        it('converts camelCase to Title Case', () => {
            expect(formatLabel('vendorPayments')).toBe('Vendor Payments');
            expect(formatLabel('merchantDeposits')).toBe('Merchant Deposits');
        });

        it('handles mixed formats', () => {
            expect(formatLabel('vendor_paymentsACH')).toBe('Vendor Payments Ach');
            expect(formatLabel('ACH_payments')).toBe('Ach Payments');
        });

        it('handles already formatted strings', () => {
            expect(formatLabel('Vendor Payments')).toBe('Vendor Payments');
        });

        it('handles single words', () => {
            expect(formatLabel('payroll')).toBe('Payroll');
            expect(formatLabel('PAYROLL')).toBe('Payroll');
        });
    });
});
