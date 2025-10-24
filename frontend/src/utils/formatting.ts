import { format, parseISO } from 'date-fns';

/**
 * Format currency values with proper locale and currency symbol
 */
export const formatCurrency = (
    amount: number,
    options: {
        currency?: string;
        minimumFractionDigits?: number;
        showSign?: boolean;
    } = {}
): string => {
    const { currency = 'USD', minimumFractionDigits = 2, showSign = false } = options;

    const formatter = new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency,
        minimumFractionDigits,
        maximumFractionDigits: minimumFractionDigits
    });

    const formatted = formatter.format(Math.abs(amount));

    if (showSign) {
        return amount >= 0 ? `+${formatted}` : `-${formatted}`;
    }

    return amount >= 0 ? formatted : `-${formatted}`;
};

/**
 * Format percentage values
 */
export const formatPercentage = (
    value: number,
    options: { minimumFractionDigits?: number; showSign?: boolean } = {}
): string => {
    const { minimumFractionDigits = 1, showSign = false } = options;

    const formatted = value.toFixed(minimumFractionDigits) + '%';

    if (showSign && value > 0) {
        return `+${formatted}`;
    }

    return formatted;
};

/**
 * Format large numbers with appropriate suffixes (K, M, B)
 */
export const formatNumber = (num: number, options: { precision?: number; currency?: boolean } = {}): string => {
    const { precision = 1, currency = false } = options;

    if (num === 0) return currency ? '$0' : '0';

    const absNum = Math.abs(num);
    const sign = num < 0 ? '-' : '';

    let value: number;
    let suffix: string;

    if (absNum >= 1e9) {
        value = absNum / 1e9;
        suffix = 'B';
    } else if (absNum >= 1e6) {
        value = absNum / 1e6;
        suffix = 'M';
    } else if (absNum >= 1e3) {
        value = absNum / 1e3;
        suffix = 'K';
    } else {
        value = absNum;
        suffix = '';
    }

    const formatted = precision > 0 ? value.toFixed(precision) : Math.round(value).toString();
    const result = `${sign}${formatted}${suffix}`;

    return currency ? `$${result}` : result;
};

/**
 * Format date strings with various options
 */
export const formatDate = (date: string | Date, formatStr: string = 'MMM dd, yyyy'): string => {
    try {
        const dateObj = typeof date === 'string' ? parseISO(date) : date;
        return format(dateObj, formatStr);
    } catch (error) {
        console.error('Date formatting error:', error);
        return 'Invalid Date';
    }
};

/**
 * Format relative time (e.g., "2 days ago", "in 3 hours")
 */
export const formatRelativeTime = (date: string | Date): string => {
    try {
        const dateObj = typeof date === 'string' ? parseISO(date) : date;
        const now = new Date();
        const diffMs = now.getTime() - dateObj.getTime();
        const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
        const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
        const diffMinutes = Math.floor(diffMs / (1000 * 60));

        if (diffDays > 0) {
            return diffDays === 1 ? '1 day ago' : `${diffDays} days ago`;
        } else if (diffHours > 0) {
            return diffHours === 1 ? '1 hour ago' : `${diffHours} hours ago`;
        } else if (diffMinutes > 0) {
            return diffMinutes === 1 ? '1 minute ago' : `${diffMinutes} minutes ago`;
        } else {
            return 'Just now';
        }
    } catch (error) {
        console.error('Relative time formatting error:', error);
        return 'Unknown time';
    }
};

/**
 * Format transaction amounts with proper sign and color coding
 */
export const formatTransactionAmount = (
    amount: number
): {
    formatted: string;
    className: string;
    isPositive: boolean;
} => {
    const isPositive = amount >= 0;
    const formatted = formatCurrency(Math.abs(amount));

    return {
        formatted: isPositive ? `+${formatted}` : `-${formatted}`,
        className: isPositive ? 'text-green-600' : 'text-red-600',
        isPositive
    };
};

/**
 * Capitalize first letter of each word
 */
export const toTitleCase = (str: string): string => {
    return str
        .split(' ')
        .map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
        .join(' ');
};

/**
 * Convert snake_case or camelCase to Title Case
 */
export const formatLabel = (str: string): string => {
    return str
        .replace(/([a-z])([A-Z])/g, '$1 $2') // camelCase to space
        .replace(/_/g, ' ') // snake_case to space
        .split(' ')
        .map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
        .join(' ');
};
