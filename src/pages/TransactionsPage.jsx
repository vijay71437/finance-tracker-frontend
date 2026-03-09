import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  Box, Card, Table, TableBody, TableCell, TableContainer, TableHead, TableRow,
  Button, Dialog, DialogTitle, DialogContent, DialogActions, TextField, MenuItem,
  IconButton, Chip, Typography, TablePagination, Grid, InputAdornment, CircularProgress,
} from '@mui/material';
import { alpha } from '@mui/material/styles';
import AddIcon from '@mui/icons-material/Add';
import DeleteIcon from '@mui/icons-material/Delete';
import EditIcon from '@mui/icons-material/Edit';
import SearchIcon from '@mui/icons-material/Search';
import FilterListIcon from '@mui/icons-material/FilterList';
import {
  fetchTransactions, createTransaction, updateTransaction, deleteTransaction,
  selectTransactions, selectTransactionsPagination, selectTransactionsLoading,
} from '../store/slices/transactionsSlice';
import { fetchAccounts, selectAccounts } from '../store/slices/accountsSlice';
import PageHeader from '../components/common/PageHeader';
import EmptyState from '../components/common/EmptyState';
import { formatCurrency, formatDate, startOfMonth, endOfMonth, getTransactionColor } from '../utils';
import dayjs from 'dayjs';

const TYPES = ['INCOME', 'EXPENSE', 'TRANSFER'];
const CATEGORIES = [
  { id: 1, name: 'Salary' }, { id: 2, name: 'Freelance' }, { id: 3, name: 'Investments' },
  { id: 4, name: 'Other Income' }, { id: 5, name: 'Food & Dining' }, { id: 6, name: 'Transport' },
  { id: 7, name: 'Shopping' }, { id: 8, name: 'Entertainment' }, { id: 9, name: 'Health' },
  { id: 10, name: 'Education' }, { id: 11, name: 'Utilities' }, { id: 12, name: 'Rent' },
  { id: 13, name: 'Travel' }, { id: 14, name: 'Subscriptions' }, { id: 15, name: 'Gifts' },
  { id: 16, name: 'Other Expense' },
];

const defaultForm = {
  accountUuid: '', categoryId: '', amount: '', type: 'EXPENSE',
  description: '', transactionDate: dayjs().format('YYYY-MM-DD'),
};

export default function TransactionsPage() {
  const dispatch = useDispatch();
  const transactions = useSelector(selectTransactions);
  const pagination = useSelector(selectTransactionsPagination);
  const loading = useSelector(selectTransactionsLoading);
  const accounts = useSelector(selectAccounts);

  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState(defaultForm);
  const [search, setSearch] = useState('');
  const [filters, setFilters] = useState({
    startDate: startOfMonth(), endDate: endOfMonth(), type: '',
  });
  const [page, setPage] = useState(0);

  const loadTransactions = (p = page) => {
    dispatch(fetchTransactions({
      startDate: filters.startDate, endDate: filters.endDate,
      type: filters.type || undefined, page: p, size: 20,
    }));
  };

  useEffect(() => {
    dispatch(fetchAccounts());
    loadTransactions(0);
  }, [dispatch]);

  useEffect(() => { loadTransactions(0); setPage(0); }, [filters]);

  const handleOpen = (txn = null) => {
    if (txn) {
      setEditing(txn);
      setForm({
        accountUuid: txn.account?.uuid || '',
        categoryId: txn.category?.id || '',
        amount: txn.amount, type: txn.type,
        description: txn.description || '',
        transactionDate: txn.transactionDate,
      });
    } else {
      setEditing(null);
      setForm({ ...defaultForm, accountUuid: accounts[0]?.uuid || '' });
    }
    setOpen(true);
  };

  const handleSave = async () => {
    if (!form.accountUuid || !form.amount || !form.type) return;
    setSaving(true);
    const payload = {
      ...form,
      amount: parseFloat(form.amount),
      categoryId: form.categoryId || undefined,
    };
    if (editing) {
      await dispatch(updateTransaction({ uuid: editing.uuid, data: payload }));
    } else {
      await dispatch(createTransaction(payload));
    }
    setSaving(false);
    setOpen(false);
    loadTransactions(0);
  };

  const handleDelete = async () => {
    await dispatch(deleteTransaction(deleting.uuid));
    setDeleting(null);
    loadTransactions(0);
  };

  const filtered = transactions.filter(t =>
    !search || t.description?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <Box>
      <PageHeader
        title="Transactions"
        subtitle="Track all your income and expenses"
        action={
          <Button variant="contained" startIcon={<AddIcon />} onClick={() => handleOpen()}>
            Add Transaction
          </Button>
        }
      />

      {/* Filters */}
      <Card sx={{ p: 2, mb: 2.5 }}>
        <Grid container spacing={2} alignItems="center">
          <Grid item xs={12} sm={4}>
            <TextField fullWidth placeholder="Search transactions..."
              value={search} onChange={(e) => setSearch(e.target.value)}
              InputProps={{ startAdornment: <InputAdornment position="start"><SearchIcon sx={{ fontSize: 18, color: 'text.secondary' }} /></InputAdornment> }} />
          </Grid>
          <Grid item xs={6} sm={2}>
            <TextField type="date" label="From" value={filters.startDate} fullWidth
              onChange={(e) => setFilters({ ...filters, startDate: e.target.value })}
              InputLabelProps={{ shrink: true }} />
          </Grid>
          <Grid item xs={6} sm={2}>
            <TextField type="date" label="To" value={filters.endDate} fullWidth
              onChange={(e) => setFilters({ ...filters, endDate: e.target.value })}
              InputLabelProps={{ shrink: true }} />
          </Grid>
          <Grid item xs={6} sm={2}>
            <TextField select label="Type" value={filters.type} fullWidth
              onChange={(e) => setFilters({ ...filters, type: e.target.value })}>
              <MenuItem value="">All Types</MenuItem>
              {TYPES.map(t => <MenuItem key={t} value={t}>{t}</MenuItem>)}
            </TextField>
          </Grid>
          <Grid item xs={6} sm={2}>
            <Button variant="outlined" startIcon={<FilterListIcon />}
              onClick={() => setFilters({ startDate: startOfMonth(), endDate: endOfMonth(), type: '' })}
              fullWidth>
              Reset
            </Button>
          </Grid>
        </Grid>
      </Card>

      {/* Table */}
      <Card>
        {loading ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', py: 6 }}>
            <CircularProgress color="primary" />
          </Box>
        ) : filtered.length === 0 ? (
          <EmptyState icon="💸" title="No transactions found"
            description="Add your first transaction or adjust your filters"
            action={() => handleOpen()} actionLabel="Add Transaction" />
        ) : (
          <>
            <TableContainer>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell>Description</TableCell>
                    <TableCell>Type</TableCell>
                    <TableCell>Category</TableCell>
                    <TableCell>Account</TableCell>
                    <TableCell>Date</TableCell>
                    <TableCell align="right">Amount</TableCell>
                    <TableCell align="center">Actions</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {filtered.map((t) => (
                    <TableRow key={t.uuid} sx={{ '&:hover': { background: 'rgba(255,255,255,0.02)' } }}>
                      <TableCell>
                        <Typography variant="body2" sx={{ fontWeight: 500 }}>
                          {t.description || '—'}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Chip label={t.type} size="small" sx={{
                          background: alpha(getTransactionColor(t.type), 0.12),
                          color: getTransactionColor(t.type),
                          fontWeight: 600, fontSize: 11,
                        }} />
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                          {t.category?.name || '—'}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                          {t.account?.name || '—'}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                          {formatDate(t.transactionDate)}
                        </Typography>
                      </TableCell>
                      <TableCell align="right">
                        <Typography variant="body2" sx={{
                          fontWeight: 700, color: getTransactionColor(t.type),
                          fontFamily: '"DM Mono", monospace',
                        }}>
                          {t.type === 'EXPENSE' ? '-' : '+'}{formatCurrency(t.amount)}
                        </Typography>
                      </TableCell>
                      <TableCell align="center">
                        <Box sx={{ display: 'flex', justifyContent: 'center', gap: 0.5 }}>
                          <IconButton size="small" onClick={() => handleOpen(t)}
                            sx={{ color: 'text.secondary', '&:hover': { color: 'primary.main' } }}>
                            <EditIcon sx={{ fontSize: 16 }} />
                          </IconButton>
                          <IconButton size="small" onClick={() => setDeleting(t)}
                            sx={{ color: 'text.secondary', '&:hover': { color: '#FF5C6C' } }}>
                            <DeleteIcon sx={{ fontSize: 16 }} />
                          </IconButton>
                        </Box>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
            <TablePagination
              component="div"
              count={pagination.totalElements || filtered.length}
              page={page} rowsPerPage={20} rowsPerPageOptions={[20]}
              onPageChange={(_, p) => { setPage(p); loadTransactions(p); }}
              sx={{ borderTop: '1px solid rgba(255,255,255,0.04)', color: 'text.secondary' }}
            />
          </>
        )}
      </Card>

      {/* Add/Edit Dialog */}
      <Dialog open={open} onClose={() => setOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ fontWeight: 700 }}>{editing ? 'Edit Transaction' : 'Add Transaction'}</DialogTitle>
        <DialogContent sx={{ display: 'flex', flexDirection: 'column', gap: 2, pt: '16px !important' }}>
          <Grid container spacing={2}>
            <Grid item xs={6}>
              <TextField select label="Type" value={form.type} fullWidth
                onChange={(e) => setForm({ ...form, type: e.target.value })}>
                {TYPES.map(t => <MenuItem key={t} value={t}>{t}</MenuItem>)}
              </TextField>
            </Grid>
            <Grid item xs={6}>
              <TextField label="Amount" type="number" value={form.amount} fullWidth
                onChange={(e) => setForm({ ...form, amount: e.target.value })}
                InputProps={{ startAdornment: <InputAdornment position="start">$</InputAdornment> }} />
            </Grid>
          </Grid>
          <TextField select label="Account" value={form.accountUuid} fullWidth
            onChange={(e) => setForm({ ...form, accountUuid: e.target.value })}>
            {accounts.map(a => <MenuItem key={a.uuid} value={a.uuid}>{a.name}</MenuItem>)}
          </TextField>
          <TextField select label="Category (optional)" value={form.categoryId} fullWidth
            onChange={(e) => setForm({ ...form, categoryId: e.target.value })}>
            <MenuItem value="">No category</MenuItem>
            {CATEGORIES.map(c => <MenuItem key={c.id} value={c.id}>{c.name}</MenuItem>)}
          </TextField>
          <TextField label="Description" value={form.description} fullWidth
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            placeholder="What was this for?" />
          <TextField type="date" label="Date" value={form.transactionDate} fullWidth
            onChange={(e) => setForm({ ...form, transactionDate: e.target.value })}
            InputLabelProps={{ shrink: true }} />
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 3 }}>
          <Button onClick={() => setOpen(false)} variant="outlined">Cancel</Button>
          <Button onClick={handleSave} variant="contained" disabled={saving || !form.amount || !form.accountUuid}>
            {saving ? <CircularProgress size={18} color="inherit" /> : editing ? 'Save' : 'Add'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Delete Confirm */}
      <Dialog open={!!deleting} onClose={() => setDeleting(null)} maxWidth="xs" fullWidth>
        <DialogTitle>Delete Transaction</DialogTitle>
        <DialogContent>
          <Typography>Delete this transaction? This will reverse the balance change.</Typography>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 3 }}>
          <Button onClick={() => setDeleting(null)} variant="outlined">Cancel</Button>
          <Button onClick={handleDelete} variant="contained" color="error">Delete</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
