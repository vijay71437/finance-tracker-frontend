import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { transactionsAPI } from '../../services/api';
import { toast } from 'react-toastify';

export const fetchTransactions = createAsyncThunk(
  'transactions/fetchAll',
  async (params, { rejectWithValue }) => {
    try {
      const res = await transactionsAPI.getAll(params);
      return res.data.data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || 'Failed to fetch transactions');
    }
  }
);

export const fetchSummary = createAsyncThunk(
  'transactions/fetchSummary',
  async (params, { rejectWithValue }) => {
    try {
      const res = await transactionsAPI.getSummary(params);
      return res.data.data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || 'Failed to fetch summary');
    }
  }
);

export const createTransaction = createAsyncThunk(
  'transactions/create',
  async (data, { rejectWithValue }) => {
    try {
      const res = await transactionsAPI.create(data);
      return res.data.data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || 'Failed to create transaction');
    }
  }
);

export const updateTransaction = createAsyncThunk(
  'transactions/update',
  async ({ uuid, data }, { rejectWithValue }) => {
    try {
      const res = await transactionsAPI.update(uuid, data);
      return res.data.data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || 'Failed to update transaction');
    }
  }
);

export const deleteTransaction = createAsyncThunk(
  'transactions/delete',
  async (uuid, { rejectWithValue }) => {
    try {
      await transactionsAPI.delete(uuid);
      return uuid;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || 'Failed to delete transaction');
    }
  }
);

const transactionsSlice = createSlice({
  name: 'transactions',
  initialState: {
    items: [],
    pagination: { page: 0, size: 20, totalElements: 0, totalPages: 0 },
    summary: null,
    loading: false,
    summaryLoading: false,
    error: null,
    filters: {
      startDate: null,
      endDate: null,
      type: '',
    },
  },
  reducers: {
    setFilters: (state, action) => { state.filters = { ...state.filters, ...action.payload }; },
    clearFilters: (state) => { state.filters = { startDate: null, endDate: null, type: '' }; },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchTransactions.pending, (state) => { state.loading = true; })
      .addCase(fetchTransactions.fulfilled, (state, action) => {
        state.loading = false;
        const payload = action.payload;
        // Handle both paginated and plain array responses
        if (payload?.content) {
          state.items = payload.content;
          state.pagination = {
            page: payload.number || 0,
            size: payload.size || 20,
            totalElements: payload.totalElements || 0,
            totalPages: payload.totalPages || 0,
          };
        } else if (Array.isArray(payload)) {
          state.items = payload;
        } else if (payload?.data) {
          state.items = Array.isArray(payload.data) ? payload.data : [payload.data];
        }
      })
      .addCase(fetchTransactions.rejected, (state, action) => {
        state.loading = false; state.error = action.payload;
      })
      .addCase(fetchSummary.pending, (state) => { state.summaryLoading = true; })
      .addCase(fetchSummary.fulfilled, (state, action) => {
        state.summaryLoading = false;
        state.summary = action.payload?.data || action.payload;
      })
      .addCase(fetchSummary.rejected, (state) => { state.summaryLoading = false; })
      .addCase(createTransaction.fulfilled, (state, action) => {
        const txn = action.payload?.data || action.payload;
        state.items.unshift(txn);
        state.pagination.totalElements += 1;
        toast.success('Transaction added!');
      })
      .addCase(updateTransaction.fulfilled, (state, action) => {
        const updated = action.payload?.data || action.payload;
        const idx = state.items.findIndex(t => t.uuid === updated.uuid);
        if (idx !== -1) state.items[idx] = updated;
        toast.success('Transaction updated!');
      })
      .addCase(deleteTransaction.fulfilled, (state, action) => {
        state.items = state.items.filter(t => t.uuid !== action.payload);
        state.pagination.totalElements -= 1;
        toast.success('Transaction deleted!');
      });
  },
});

export const { setFilters, clearFilters } = transactionsSlice.actions;

export const selectTransactions = (state) => state.transactions.items;
export const selectTransactionsPagination = (state) => state.transactions.pagination;
export const selectTransactionsSummary = (state) => state.transactions.summary;
export const selectTransactionsLoading = (state) => state.transactions.loading;
export const selectTransactionsFilters = (state) => state.transactions.filters;

export default transactionsSlice.reducer;
