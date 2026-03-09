import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { budgetsAPI } from '../../services/api';
import { toast } from 'react-toastify';

export const fetchBudgets = createAsyncThunk('budgets/fetchAll', async (_, { rejectWithValue }) => {
  try {
    const res = await budgetsAPI.getAll();
    return res.data.data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Failed to fetch budgets');
  }
});

export const createBudget = createAsyncThunk('budgets/create', async (data, { rejectWithValue }) => {
  try {
    const res = await budgetsAPI.create(data);
    return res.data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Failed to create budget');
  }
});

export const deleteBudget = createAsyncThunk('budgets/delete', async (uuid, { rejectWithValue }) => {
  try {
    await budgetsAPI.delete(uuid);
    return uuid;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Failed to delete budget');
  }
});

const budgetsSlice = createSlice({
  name: 'budgets',
  initialState: { items: [], loading: false, error: null },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchBudgets.pending, (state) => { state.loading = true; })
      .addCase(fetchBudgets.fulfilled, (state, action) => {
        state.loading = false;
        const payload = action.payload;
        state.items = Array.isArray(payload) ? payload : (payload?.data || payload?.content || []);
      })
      .addCase(fetchBudgets.rejected, (state, action) => {
        state.loading = false; state.error = action.payload;
      })
      .addCase(createBudget.fulfilled, (state, action) => {
        const budget = action.payload?.data || action.payload;
        state.items.push(budget);
        toast.success('Budget created!');
      })
      .addCase(deleteBudget.fulfilled, (state, action) => {
        state.items = state.items.filter(b => b.uuid !== action.payload);
        toast.success('Budget deleted!');
      });
  },
});

export const selectBudgets = (state) => state.budgets.items;
export const selectBudgetsLoading = (state) => state.budgets.loading;

export default budgetsSlice.reducer;
