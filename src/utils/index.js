import dayjs from 'dayjs';

// ── Currency formatting ───────────────────────────────────────────────────────
export const formatCurrency = (amount, currency = 'USD') => {
  const num = parseFloat(amount) || 0;
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(num);
};

export const formatCompact = (amount, currency = 'USD') => {
  const num = parseFloat(amount) || 0;
  if (Math.abs(num) >= 1000000) return `${(num / 1000000).toFixed(1)}M`;
  if (Math.abs(num) >= 1000) return `${(num / 1000).toFixed(1)}K`;
  return formatCurrency(num, currency);
};

// ── Date formatting ───────────────────────────────────────────────────────────
export const formatDate = (date) => dayjs(date).format('MMM D, YYYY');
export const formatDateShort = (date) => dayjs(date).format('MMM D');
export const formatDateISO = (date) => dayjs(date).format('YYYY-MM-DD');
export const startOfMonth = () => dayjs().startOf('month').format('YYYY-MM-DD');
export const endOfMonth = () => dayjs().endOf('month').format('YYYY-MM-DD');
export const startOfYear = () => dayjs().startOf('year').format('YYYY-MM-DD');
export const endOfYear = () => dayjs().endOf('year').format('YYYY-MM-DD');

// ── Transaction helpers ───────────────────────────────────────────────────────
export const isIncome = (type) => type === 'INCOME';
export const isExpense = (type) => type === 'EXPENSE';

export const getTransactionColor = (type) => {
  switch (type) {
    case 'INCOME': return '#00D4AA';
    case 'EXPENSE': return '#FF5C6C';
    case 'TRANSFER': return '#7C6AF5';
    default: return '#7A8AAA';
  }
};

export const getAccountTypeIcon = (type) => {
  const icons = {
    CASH: '💵', BANK: '🏦', CREDIT: '💳',
    SAVINGS: '🏪', INVESTMENT: '📈', WALLET: '👛',
  };
  return icons[type] || '💰';
};

export const getAccountTypeColor = (type) => {
  const colors = {
    CASH: '#00D4AA', BANK: '#7C6AF5', CREDIT: '#FF5C6C',
    SAVINGS: '#FFB547', INVESTMENT: '#4FC3F7', WALLET: '#F06292',
  };
  return colors[type] || '#7A8AAA';
};

// ── Budget helpers ────────────────────────────────────────────────────────────
export const getBudgetStatus = (spent, amount) => {
  const pct = (spent / amount) * 100;
  if (pct >= 100) return { color: '#FF5C6C', label: 'Over Budget', severity: 'error' };
  if (pct >= 80) return { color: '#FFB547', label: 'Warning', severity: 'warning' };
  return { color: '#00D4AA', label: 'On Track', severity: 'success' };
};

// ── Category colors ───────────────────────────────────────────────────────────
export const CATEGORY_COLORS = [
  '#00D4AA', '#7C6AF5', '#FF5C6C', '#FFB547', '#4FC3F7',
  '#F06292', '#AED581', '#FF8A65', '#BA68C8', '#4DB6AC',
  '#FFD54F', '#90CAF9', '#A5D6A7', '#FFCC02', '#CE93D8',
  '#80CBC4',
];

export const getCategoryColor = (index) => CATEGORY_COLORS[index % CATEGORY_COLORS.length];

// ── Number helpers ────────────────────────────────────────────────────────────
export const clamp = (val, min, max) => Math.min(Math.max(val, min), max);
export const pct = (part, total) => total > 0 ? clamp((part / total) * 100, 0, 100) : 0;
