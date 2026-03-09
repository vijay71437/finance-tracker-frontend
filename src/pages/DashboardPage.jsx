import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Grid, Card, Box, Typography, Skeleton, Chip } from '@mui/material';
import { alpha } from '@mui/material/styles';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip as ReTooltip,
  ResponsiveContainer, PieChart, Pie, Cell, Legend,
} from 'recharts';
import TrendingUpIcon from '@mui/icons-material/TrendingUp';
import TrendingDownIcon from '@mui/icons-material/TrendingDown';
import AccountBalanceWalletIcon from '@mui/icons-material/AccountBalanceWallet';
import SwapHorizIcon from '@mui/icons-material/SwapHoriz';
import { fetchAccounts, selectAccounts } from '../store/slices/accountsSlice';
import { fetchTransactions, fetchSummary, selectTransactions, selectTransactionsSummary } from '../store/slices/transactionsSlice';
import { fetchBudgets, selectBudgets } from '../store/slices/budgetsSlice';
import { selectUser } from '../store/slices/authSlice';
import StatCard from '../components/common/StatCard';
import { formatCurrency, formatDate, startOfMonth, endOfMonth, getTransactionColor, pct, getCategoryColor } from '../utils';
import dayjs from 'dayjs';

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <Box sx={{ background: '#1A2540', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 2, p: 1.5 }}>
      <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block', mb: 0.5 }}>{label}</Typography>
      {payload.map((p) => (
        <Typography key={p.name} variant="body2" sx={{ color: p.color, fontWeight: 600 }}>
          {p.name}: {formatCurrency(p.value)}
        </Typography>
      ))}
    </Box>
  );
};

export default function DashboardPage() {
  const dispatch = useDispatch();
  const user = useSelector(selectUser);
  const accounts = useSelector(selectAccounts);
  const transactions = useSelector(selectTransactions);
  const summary = useSelector(selectTransactionsSummary);
  const budgets = useSelector(selectBudgets);

  const start = startOfMonth();
  const end = endOfMonth();

  useEffect(() => {
    dispatch(fetchAccounts());
    dispatch(fetchTransactions({ startDate: start, endDate: end, page: 0, size: 10 }));
    dispatch(fetchSummary({ startDate: start, endDate: end }));
    dispatch(fetchBudgets());
  }, [dispatch]);

  const totalBalance = accounts.reduce((sum, a) => sum + parseFloat(a.balance || 0), 0);
  const totalIncome = parseFloat(summary?.totalIncome || 0);
  const totalExpense = parseFloat(summary?.totalExpense || 0);
  const netSavings = totalIncome - totalExpense;

  // Build daily chart data from transactions
  const dailyMap = {};
  transactions.forEach(t => {
    const d = dayjs(t.transactionDate).format('MMM D');
    if (!dailyMap[d]) dailyMap[d] = { date: d, income: 0, expense: 0 };
    if (t.type === 'INCOME') dailyMap[d].income += parseFloat(t.amount);
    else if (t.type === 'EXPENSE') dailyMap[d].expense += parseFloat(t.amount);
  });
  const chartData = Object.values(dailyMap).slice(-14);

  // Category pie data
  const categoryData = summary?.categoryBreakdown?.slice(0, 6).map((c, i) => ({
    name: c.categoryName || 'Other',
    value: parseFloat(c.total || 0),
    color: getCategoryColor(i),
  })) || [];

  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening';

  return (
    <Box>
      {/* Greeting */}
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" sx={{ fontWeight: 700, mb: 0.5 }}>
          {greeting}, {user?.fullName?.split(' ')[0] || 'there'} 👋
        </Typography>
        <Typography variant="body2" sx={{ color: 'text.secondary' }}>
          Here's your financial overview for {dayjs().format('MMMM YYYY')}
        </Typography>
      </Box>

      {/* Stat Cards */}
      <Grid container spacing={2.5} sx={{ mb: 3 }}>
        {[
          { title: 'Total Balance', value: formatCurrency(totalBalance), icon: AccountBalanceWalletIcon, color: '#00D4AA', subtitle: `${accounts.length} accounts` },
          { title: 'Monthly Income', value: formatCurrency(totalIncome), icon: TrendingUpIcon, color: '#00D4AA', subtitle: 'This month' },
          { title: 'Monthly Expenses', value: formatCurrency(totalExpense), icon: TrendingDownIcon, color: '#FF5C6C', subtitle: 'This month' },
          { title: 'Net Savings', value: formatCurrency(netSavings), icon: SwapHorizIcon, color: netSavings >= 0 ? '#00D4AA' : '#FF5C6C', subtitle: 'Income − Expenses' },
        ].map((s) => (
          <Grid item xs={12} sm={6} xl={3} key={s.title}>
            <StatCard {...s} />
          </Grid>
        ))}
      </Grid>

      {/* Charts Row */}
      <Grid container spacing={2.5} sx={{ mb: 3 }}>
        {/* Area Chart */}
        <Grid item xs={12} lg={8}>
          <Card sx={{ p: 3, height: 320 }}>
            <Typography variant="h6" sx={{ fontWeight: 600, mb: 2 }}>Cash Flow</Typography>
            {chartData.length > 0 ? (
              <ResponsiveContainer width="100%" height={240}>
                <AreaChart data={chartData}>
                  <defs>
                    <linearGradient id="income" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#00D4AA" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#00D4AA" stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="expense" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#FF5C6C" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#FF5C6C" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
                  <XAxis dataKey="date" stroke="#7A8AAA" tick={{ fontSize: 11 }} />
                  <YAxis stroke="#7A8AAA" tick={{ fontSize: 11 }} tickFormatter={v => `$${v}`} />
                  <ReTooltip content={<CustomTooltip />} />
                  <Area type="monotone" dataKey="income" name="Income" stroke="#00D4AA" fill="url(#income)" strokeWidth={2} />
                  <Area type="monotone" dataKey="expense" name="Expense" stroke="#FF5C6C" fill="url(#expense)" strokeWidth={2} />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: 240 }}>
                <Typography sx={{ color: 'text.secondary' }}>No transactions this month</Typography>
              </Box>
            )}
          </Card>
        </Grid>

        {/* Pie Chart */}
        <Grid item xs={12} lg={4}>
          <Card sx={{ p: 3, height: 320 }}>
            <Typography variant="h6" sx={{ fontWeight: 600, mb: 2 }}>Spending by Category</Typography>
            {categoryData.length > 0 ? (
              <ResponsiveContainer width="100%" height={240}>
                <PieChart>
                  <Pie data={categoryData} cx="50%" cy="50%" innerRadius={60} outerRadius={90}
                    paddingAngle={3} dataKey="value">
                    {categoryData.map((entry, i) => (
                      <Cell key={i} fill={entry.color} />
                    ))}
                  </Pie>
                  <ReTooltip formatter={(v) => formatCurrency(v)} />
                  <Legend formatter={(v) => <span style={{ fontSize: 11, color: '#7A8AAA' }}>{v}</span>} />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: 240 }}>
                <Typography sx={{ color: 'text.secondary' }}>No data available</Typography>
              </Box>
            )}
          </Card>
        </Grid>
      </Grid>

      {/* Bottom Row */}
      <Grid container spacing={2.5}>
        {/* Recent transactions */}
        <Grid item xs={12} lg={7}>
          <Card sx={{ p: 3 }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
              <Typography variant="h6" sx={{ fontWeight: 600 }}>Recent Transactions</Typography>
              <Chip label="This month" size="small" sx={{ background: alpha('#00D4AA', 0.1), color: '#00D4AA', fontSize: 11 }} />
            </Box>
            {transactions.length === 0 ? (
              <Typography sx={{ color: 'text.secondary', py: 3, textAlign: 'center' }}>No transactions yet</Typography>
            ) : (
              transactions.slice(0, 6).map((t) => (
                <Box key={t.uuid} sx={{
                  display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                  py: 1.5, borderBottom: '1px solid rgba(255,255,255,0.04)',
                  '&:last-child': { borderBottom: 0 },
                }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                    <Box sx={{
                      width: 36, height: 36, borderRadius: 2,
                      background: alpha(getTransactionColor(t.type), 0.12),
                      display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 16,
                    }}>
                      {t.type === 'INCOME' ? '💰' : t.type === 'EXPENSE' ? '💸' : '↔️'}
                    </Box>
                    <Box>
                      <Typography variant="body2" sx={{ fontWeight: 500, lineHeight: 1.2 }}>
                        {t.description || t.type}
                      </Typography>
                      <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                        {formatDate(t.transactionDate)}
                      </Typography>
                    </Box>
                  </Box>
                  <Typography variant="body2" sx={{ fontWeight: 600, color: getTransactionColor(t.type) }}>
                    {t.type === 'EXPENSE' ? '-' : '+'}{formatCurrency(t.amount)}
                  </Typography>
                </Box>
              ))
            )}
          </Card>
        </Grid>

        {/* Budget overview */}
        <Grid item xs={12} lg={5}>
          <Card sx={{ p: 3 }}>
            <Typography variant="h6" sx={{ fontWeight: 600, mb: 2 }}>Budget Overview</Typography>
            {budgets.length === 0 ? (
              <Typography sx={{ color: 'text.secondary', py: 3, textAlign: 'center' }}>No budgets set</Typography>
            ) : (
              budgets.slice(0, 4).map((b) => {
                const used = pct(parseFloat(b.spent), parseFloat(b.amount));
                const color = used >= 100 ? '#FF5C6C' : used >= 80 ? '#FFB547' : '#00D4AA';
                return (
                  <Box key={b.uuid} sx={{ mb: 2.5, '&:last-child': { mb: 0 } }}>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.75 }}>
                      <Typography variant="body2" sx={{ fontWeight: 500 }}>{b.name}</Typography>
                      <Typography variant="body2" sx={{ color }}>
                        {formatCurrency(b.spent)} / {formatCurrency(b.amount)}
                      </Typography>
                    </Box>
                    <Box sx={{ height: 6, borderRadius: 3, background: 'rgba(255,255,255,0.06)' }}>
                      <Box sx={{
                        height: '100%', borderRadius: 3,
                        width: `${Math.min(used, 100)}%`,
                        background: color,
                        transition: 'width 0.6s ease',
                      }} />
                    </Box>
                    <Typography variant="caption" sx={{ color: 'text.secondary', mt: 0.5, display: 'block' }}>
                      {used.toFixed(0)}% used
                    </Typography>
                  </Box>
                );
              })
            )}
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
}
