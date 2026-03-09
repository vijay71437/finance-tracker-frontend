import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { accountsAPI } from '../../services/api';
import { toast } from 'react-toastify';

export const fetchAccounts = createAsyncThunk('accounts/fetchAll', async (_, { rejectWithValue }) => {
  try {
    const res = await accountsAPI.getAll();
    return res.data.data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Failed to fetch accounts');
  }
});

export const createAccount = createAsyncThunk('accounts/create', async (data, { rejectWithValue }) => {
  try {
    const res = await accountsAPI.create(data);
    return res.data.data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Failed to create account');
  }
});

export const updateAccount = createAsyncThunk('accounts/update', async ({ uuid, data }, { rejectWithValue }) => {
  try {
    const res = await accountsAPI.update(uuid, data);
    return res.data.data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Failed to update account');
  }
});

export const deleteAccount = createAsyncThunk('accounts/delete', async (uuid, { rejectWithValue }) => {
  try {
    await accountsAPI.delete(uuid);
    return uuid;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Failed to delete account');
  }
});

const accountsSlice = createSlice({
  name: 'accounts',
  initialState: { items: [], loading: false, error: null },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchAccounts.pending, (state) => { state.loading = true; })
      .addCase(fetchAccounts.fulfilled, (state, action) => {
        state.loading = false;
        state.items = Array.isArray(action.payload) ? action.payload : (action.payload?.data || []);
      })
      .addCase(fetchAccounts.rejected, (state, action) => {
        state.loading = false; state.error = action.payload;
      })
      .addCase(createAccount.fulfilled, (state, action) => {
        const account = action.payload?.data || action.payload;
        state.items.push(account);
        toast.success('Account created!');
      })
      .addCase(updateAccount.fulfilled, (state, action) => {
        const updated = action.payload?.data || action.payload;
        const idx = state.items.findIndex(a => a.uuid === updated.uuid);
        if (idx !== -1) state.items[idx] = updated;
        toast.success('Account updated!');
      })
      .addCase(deleteAccount.fulfilled, (state, action) => {
        state.items = state.items.filter(a => a.uuid !== action.payload);
        toast.success('Account deleted!');
      });
  },
});

export const selectAccounts = (state) => state.accounts.items;
export const selectAccountsLoading = (state) => state.accounts.loading;

export default accountsSlice.reducer;
