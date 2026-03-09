import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  Grid, Card, Box, Typography, Button, Dialog, DialogTitle,
  DialogContent, DialogActions, TextField, MenuItem, IconButton,
  Chip, CircularProgress, Skeleton,
} from '@mui/material';
import { alpha } from '@mui/material/styles';
import AddIcon from '@mui/icons-material/Add';
import DeleteIcon from '@mui/icons-material/Delete';
import EditIcon from '@mui/icons-material/Edit';
import {
  fetchAccounts, createAccount, updateAccount, deleteAccount,
  selectAccounts, selectAccountsLoading,
} from '../store/slices/accountsSlice';
import PageHeader from '../components/common/PageHeader';
import EmptyState from '../components/common/EmptyState';
import { formatCurrency, getAccountTypeIcon, getAccountTypeColor } from '../utils';

const ACCOUNT_TYPES = ['CASH', 'BANK', 'CREDIT', 'SAVINGS', 'INVESTMENT', 'WALLET'];

const defaultForm = { name: '', accountType: 'CASH', initialBalance: '', currency: 'USD' };

export default function AccountsPage() {
  const dispatch = useDispatch();
  const accounts = useSelector(selectAccounts);
  const loading = useSelector(selectAccountsLoading);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState(defaultForm);
  const [editing, setEditing] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => { dispatch(fetchAccounts()); }, [dispatch]);

  const handleOpen = (account = null) => {
    if (account) {
      setEditing(account);
      setForm({ name: account.name, accountType: account.accountType, initialBalance: account.balance, currency: account.currency });
    } else {
      setEditing(null);
      setForm(defaultForm);
    }
    setOpen(true);
  };

  const handleSave = async () => {
    setSaving(true);
    if (editing) {
      await dispatch(updateAccount({ uuid: editing.uuid, data: { name: form.name, currency: form.currency } }));
    } else {
      await dispatch(createAccount(form));
    }
    setSaving(false);
    setOpen(false);
  };

  const handleDelete = async () => {
    await dispatch(deleteAccount(deleting.uuid));
    setDeleting(null);
  };

  return (
    <Box>
      <PageHeader
        title="Accounts"
        subtitle="Manage your wallets, bank accounts, and credit cards"
        action={
          <Button variant="contained" startIcon={<AddIcon />} onClick={() => handleOpen()}>
            Add Account
          </Button>
        }
      />

      {loading ? (
        <Grid container spacing={2.5}>
          {[1, 2, 3].map(i => (
            <Grid item xs={12} sm={6} lg={4} key={i}>
              <Skeleton variant="rounded" height={180} sx={{ bgcolor: 'rgba(255,255,255,0.04)', borderRadius: 2 }} />
            </Grid>
          ))}
        </Grid>
      ) : accounts.length === 0 ? (
        <EmptyState icon="💰" title="No accounts yet"
          description="Add your first account to start tracking your finances"
          action={() => handleOpen()} actionLabel="Add Account" />
      ) : (
        <Grid container spacing={2.5}>
          {accounts.map((account) => {
            const color = getAccountTypeColor(account.accountType);
            const balance = parseFloat(account.balance || 0);
            return (
              <Grid item xs={12} sm={6} lg={4} key={account.uuid}>
                <Card sx={{
                  p: 3, position: 'relative', overflow: 'hidden',
                  background: `linear-gradient(135deg, #0D1526 0%, ${alpha(color, 0.08)} 100%)`,
                  border: `1px solid ${alpha(color, 0.2)}`,
                  transition: 'transform 0.2s, box-shadow 0.2s',
                  '&:hover': { transform: 'translateY(-2px)', boxShadow: `0 8px 30px ${alpha(color, 0.15)}` },
                }}>
                  {/* Actions */}
                  <Box sx={{ position: 'absolute', top: 12, right: 12, display: 'flex', gap: 0.5 }}>
                    <IconButton size="small" onClick={() => handleOpen(account)}
                      sx={{ color: 'text.secondary', '&:hover': { color: color } }}>
                      <EditIcon sx={{ fontSize: 16 }} />
                    </IconButton>
                    <IconButton size="small" onClick={() => setDeleting(account)}
                      sx={{ color: 'text.secondary', '&:hover': { color: '#FF5C6C' } }}>
                      <DeleteIcon sx={{ fontSize: 16 }} />
                    </IconButton>
                  </Box>

                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 3 }}>
                    <Box sx={{
                      width: 44, height: 44, borderRadius: 2.5,
                      background: alpha(color, 0.15),
                      display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 22,
                    }}>
                      {getAccountTypeIcon(account.accountType)}
                    </Box>
                    <Box>
                      <Typography variant="h6" sx={{ fontWeight: 600, lineHeight: 1.2 }}>{account.name}</Typography>
                      <Chip label={account.accountType} size="small"
                        sx={{ background: alpha(color, 0.12), color, fontSize: 10, height: 20, mt: 0.25 }} />
                    </Box>
                  </Box>

                  <Typography variant="overline" sx={{ color: 'text.secondary' }}>Balance</Typography>
                  <Typography variant="h4" sx={{ fontWeight: 700, color: balance < 0 ? '#FF5C6C' : color }}>
                    {formatCurrency(balance, account.currency)}
                  </Typography>
                </Card>
              </Grid>
            );
          })}
        </Grid>
      )}

      {/* Add / Edit Dialog */}
      <Dialog open={open} onClose={() => setOpen(false)} maxWidth="xs" fullWidth>
        <DialogTitle sx={{ fontWeight: 700 }}>{editing ? 'Edit Account' : 'Add Account'}</DialogTitle>
        <DialogContent sx={{ display: 'flex', flexDirection: 'column', gap: 2, pt: '16px !important' }}>
          <TextField label="Account Name" value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })} fullWidth />
          {!editing && (
            <>
              <TextField select label="Account Type" value={form.accountType}
                onChange={(e) => setForm({ ...form, accountType: e.target.value })} fullWidth>
                {ACCOUNT_TYPES.map(t => (
                  <MenuItem key={t} value={t}>{getAccountTypeIcon(t)} {t}</MenuItem>
                ))}
              </TextField>
              <TextField label="Initial Balance" type="number" value={form.initialBalance}
                onChange={(e) => setForm({ ...form, initialBalance: e.target.value })} fullWidth />
            </>
          )}
          <TextField label="Currency" value={form.currency}
            onChange={(e) => setForm({ ...form, currency: e.target.value })} fullWidth />
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 3 }}>
          <Button onClick={() => setOpen(false)} variant="outlined">Cancel</Button>
          <Button onClick={handleSave} variant="contained" disabled={saving || !form.name}>
            {saving ? <CircularProgress size={18} color="inherit" /> : editing ? 'Save' : 'Create'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Delete Confirm */}
      <Dialog open={!!deleting} onClose={() => setDeleting(null)} maxWidth="xs" fullWidth>
        <DialogTitle>Delete Account</DialogTitle>
        <DialogContent>
          <Typography>Are you sure you want to delete <strong>{deleting?.name}</strong>? This cannot be undone.</Typography>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 3 }}>
          <Button onClick={() => setDeleting(null)} variant="outlined">Cancel</Button>
          <Button onClick={handleDelete} variant="contained" color="error">Delete</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
