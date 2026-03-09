import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  Box, Grid, Card, Button, Dialog, DialogTitle, DialogContent, DialogActions,
  TextField, MenuItem, Typography, IconButton, Chip, LinearProgress, CircularProgress,
} from '@mui/material';
import { alpha } from '@mui/material/styles';
import AddIcon from '@mui/icons-material/Add';
import DeleteIcon from '@mui/icons-material/Delete';
import WarningAmberIcon from '@mui/icons-material/WarningAmber';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline';
import ErrorOutlineIcon from '@mui/icons-material/ErrorOutline';
import {
  fetchBudgets, createBudget, deleteBudget,
  selectBudgets, selectBudgetsLoading,
} from '../store/slices/budgetsSlice';
import PageHeader from '../components/common/PageHeader';
import EmptyState from '../components/common/EmptyState';
import { formatCurrency, getBudgetStatus, pct, startOfMonth, endOfMonth } from '../utils';
import dayjs from 'dayjs';

const PERIODS = ['WEEKLY', 'MONTHLY', 'YEARLY', 'CUSTOM'];
const CATEGORIES = [
  { id: 1, name: 'Salary' }, { id: 2, name: 'Freelance' }, { id: 5, name: 'Food & Dining' },
  { id: 6, name: 'Transport' }, { id: 7, name: 'Shopping' }, { id: 8, name: 'Entertainment' },
  { id: 9, name: 'Health' }, { id: 10, name: 'Education' }, { id: 11, name: 'Utilities' },
  { id: 12, name: 'Rent' }, { id: 13, name: 'Travel' }, { id: 14, name: 'Subscriptions' },
];

const defaultForm = {
  name: '', categoryId: '', amount: '', period: 'MONTHLY',
  startDate: startOfMonth(), endDate: endOfMonth(), alertThreshold: 80,
};

export default function BudgetsPage() {
  const dispatch = useDispatch();
  const budgets = useSelector(selectBudgets);
  const loading = useSelector(selectBudgetsLoading);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState(defaultForm);
  const [deleting, setDeleting] = useState(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => { dispatch(fetchBudgets()); }, [dispatch]);

  const handleSave = async () => {
    setSaving(true);
    await dispatch(createBudget({
      ...form,
      amount: parseFloat(form.amount),
      alertThreshold: parseFloat(form.alertThreshold),
      categoryId: form.categoryId || undefined,
    }));
    setSaving(false);
    setOpen(false);
    setForm(defaultForm);
  };

  const handleDelete = async () => {
    await dispatch(deleteBudget(deleting.uuid));
    setDeleting(null);
  };

  const StatusIcon = ({ status }) => {
    if (status.severity === 'error') return <ErrorOutlineIcon sx={{ fontSize: 16, color: '#FF5C6C' }} />;
    if (status.severity === 'warning') return <WarningAmberIcon sx={{ fontSize: 16, color: '#FFB547' }} />;
    return <CheckCircleOutlineIcon sx={{ fontSize: 16, color: '#00D4AA' }} />;
  };

  // Summary stats
  const totalBudgeted = budgets.reduce((s, b) => s + parseFloat(b.amount || 0), 0);
  const totalSpent = budgets.reduce((s, b) => s + parseFloat(b.spent || 0), 0);
  const overBudget = budgets.filter(b => parseFloat(b.spent) > parseFloat(b.amount));

  return (
    <Box>
      <PageHeader
        title="Budgets"
        subtitle="Set spending limits and track your progress"
        action={
          <Button variant="contained" startIcon={<AddIcon />} onClick={() => setOpen(true)}>
            Create Budget
          </Button>
        }
      />

      {/* Summary row */}
      {budgets.length > 0 && (
        <Grid container spacing={2} sx={{ mb: 3 }}>
          {[
            { label: 'Total Budgeted', value: formatCurrency(totalBudgeted), color: '#7C6AF5' },
            { label: 'Total Spent', value: formatCurrency(totalSpent), color: '#FF5C6C' },
            { label: 'Remaining', value: formatCurrency(totalBudgeted - totalSpent), color: '#00D4AA' },
            { label: 'Over Budget', value: `${overBudget.length} budgets`, color: overBudget.length > 0 ? '#FF5C6C' : '#00D4AA' },
          ].map(s => (
            <Grid item xs={6} sm={3} key={s.label}>
              <Card sx={{ p: 2.5, textAlign: 'center' }}>
                <Typography variant="overline" sx={{ color: 'text.secondary' }}>{s.label}</Typography>
                <Typography variant="h5" sx={{ fontWeight: 700, color: s.color, mt: 0.5 }}>{s.value}</Typography>
              </Card>
            </Grid>
          ))}
        </Grid>
      )}

      {loading ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', py: 6 }}>
          <CircularProgress color="primary" />
        </Box>
      ) : budgets.length === 0 ? (
        <EmptyState icon="🎯" title="No budgets yet"
          description="Create budget limits to keep your spending in check"
          action={() => setOpen(true)} actionLabel="Create Budget" />
      ) : (
        <Grid container spacing={2.5}>
          {budgets.map((budget) => {
            const spent = parseFloat(budget.spent || 0);
            const amount = parseFloat(budget.amount || 1);
            const usedPct = pct(spent, amount);
            const status = getBudgetStatus(spent, amount);
            return (
              <Grid item xs={12} sm={6} lg={4} key={budget.uuid}>
                <Card sx={{
                  p: 3, position: 'relative',
                  border: `1px solid ${alpha(status.color, 0.2)}`,
                  transition: 'transform 0.2s',
                  '&:hover': { transform: 'translateY(-2px)' },
                }}>
                  <IconButton size="small" onClick={() => setDeleting(budget)}
                    sx={{ position: 'absolute', top: 12, right: 12, color: 'text.secondary', '&:hover': { color: '#FF5C6C' } }}>
                    <DeleteIcon sx={{ fontSize: 16 }} />
                  </IconButton>

                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 0.5 }}>
                    <Typography variant="h6" sx={{ fontWeight: 600, flex: 1 }} noWrap>{budget.name}</Typography>
                  </Box>

                  <Box sx={{ display: 'flex', gap: 1, mb: 2.5 }}>
                    <Chip label={budget.period} size="small"
                      sx={{ background: alpha('#7C6AF5', 0.12), color: '#7C6AF5', fontSize: 10, height: 20 }} />
                    {budget.category && (
                      <Chip label={budget.category.name} size="small"
                        sx={{ background: alpha('#00D4AA', 0.1), color: '#00D4AA', fontSize: 10, height: 20 }} />
                    )}
                  </Box>

                  <Box sx={{ mb: 1.5 }}>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                      <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                        {formatCurrency(spent)} spent
                      </Typography>
                      <Typography variant="body2" sx={{ fontWeight: 600 }}>
                        {formatCurrency(amount)} limit
                      </Typography>
                    </Box>
                    <LinearProgress
                      variant="determinate"
                      value={Math.min(usedPct, 100)}
                      sx={{
                        height: 8, borderRadius: 4,
                        '& .MuiLinearProgress-bar': { background: status.color },
                      }}
                    />
                  </Box>

                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <Typography variant="body2" sx={{ fontWeight: 700, color: status.color }}>
                      {usedPct.toFixed(0)}% used
                    </Typography>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                      <StatusIcon status={status} />
                      <Typography variant="caption" sx={{ color: status.color }}>{status.label}</Typography>
                    </Box>
                  </Box>

                  <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block', mt: 1 }}>
                    {dayjs(budget.startDate).format('MMM D')} – {dayjs(budget.endDate).format('MMM D, YYYY')}
                  </Typography>
                </Card>
              </Grid>
            );
          })}
        </Grid>
      )}

      {/* Create Dialog */}
      <Dialog open={open} onClose={() => setOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ fontWeight: 700 }}>Create Budget</DialogTitle>
        <DialogContent sx={{ display: 'flex', flexDirection: 'column', gap: 2, pt: '16px !important' }}>
          <TextField label="Budget Name" value={form.name} fullWidth
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            placeholder="e.g. Monthly Food Budget" />
          <Grid container spacing={2}>
            <Grid item xs={6}>
              <TextField label="Amount" type="number" value={form.amount} fullWidth
                onChange={(e) => setForm({ ...form, amount: e.target.value })}
                InputProps={{ startAdornment: <Box component="span" sx={{ mr: 1, color: 'text.secondary' }}>$</Box> }} />
            </Grid>
            <Grid item xs={6}>
              <TextField select label="Period" value={form.period} fullWidth
                onChange={(e) => setForm({ ...form, period: e.target.value })}>
                {PERIODS.map(p => <MenuItem key={p} value={p}>{p}</MenuItem>)}
              </TextField>
            </Grid>
          </Grid>
          <TextField select label="Category (optional)" value={form.categoryId} fullWidth
            onChange={(e) => setForm({ ...form, categoryId: e.target.value })}>
            <MenuItem value="">All categories</MenuItem>
            {CATEGORIES.map(c => <MenuItem key={c.id} value={c.id}>{c.name}</MenuItem>)}
          </TextField>
          <Grid container spacing={2}>
            <Grid item xs={6}>
              <TextField type="date" label="Start Date" value={form.startDate} fullWidth
                onChange={(e) => setForm({ ...form, startDate: e.target.value })}
                InputLabelProps={{ shrink: true }} />
            </Grid>
            <Grid item xs={6}>
              <TextField type="date" label="End Date" value={form.endDate} fullWidth
                onChange={(e) => setForm({ ...form, endDate: e.target.value })}
                InputLabelProps={{ shrink: true }} />
            </Grid>
          </Grid>
          <TextField label="Alert Threshold %" type="number" value={form.alertThreshold} fullWidth
            onChange={(e) => setForm({ ...form, alertThreshold: e.target.value })}
            helperText="Get alerted when spending reaches this % of budget" />
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 3 }}>
          <Button onClick={() => setOpen(false)} variant="outlined">Cancel</Button>
          <Button onClick={handleSave} variant="contained" disabled={saving || !form.name || !form.amount}>
            {saving ? <CircularProgress size={18} color="inherit" /> : 'Create Budget'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Delete Confirm */}
      <Dialog open={!!deleting} onClose={() => setDeleting(null)} maxWidth="xs" fullWidth>
        <DialogTitle>Delete Budget</DialogTitle>
        <DialogContent>
          <Typography>Delete budget <strong>{deleting?.name}</strong>? This cannot be undone.</Typography>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 3 }}>
          <Button onClick={() => setDeleting(null)} variant="outlined">Cancel</Button>
          <Button onClick={handleDelete} variant="contained" color="error">Delete</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
