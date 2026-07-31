import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import invoiceService from './invoiceService';

const initialState = {
    invoices: [],
    isError: false,
    isSuccess: false,
    isLoading: false,
    message: '',
};

// Create new invoice
export const createInvoice = createAsyncThunk(
    'invoices/create',
    async (invoiceData, thunkAPI) => {
        try {
            return await invoiceService.createInvoice(invoiceData);
        } catch (error) {
            const message =
                (error.response &&
                    error.response.data &&
                    error.response.data.message) ||
                error.message ||
                error.toString();
            return thunkAPI.rejectWithValue(message);
        }
    }
);

// Get user invoices
export const getInvoices = createAsyncThunk(
    'invoices/getAll',
    async (_, thunkAPI) => {
        try {
            return await invoiceService.getInvoices();
        } catch (error) {
            const message =
                (error.response &&
                    error.response.data &&
                    error.response.data.message) ||
                error.message ||
                error.toString();
            return thunkAPI.rejectWithValue(message);
        }
    }
);

// Delete user invoice
export const deleteInvoice = createAsyncThunk(
    'invoices/delete',
    async (id, thunkAPI) => {
        try {
            return await invoiceService.deleteInvoice(id);
        } catch (error) {
            const message =
                (error.response &&
                    error.response.data &&
                    error.response.data.message) ||
                error.message ||
                error.toString();
            return thunkAPI.rejectWithValue(message);
        }
    }
);

// Update invoice status
export const updateInvoiceStatus = createAsyncThunk(
    'invoices/updateStatus',
    async ({ id, status, paymentStatus }, thunkAPI) => {
        try {
            return await invoiceService.updateInvoiceStatus(id, { status, paymentStatus });
        } catch (error) {
            const message =
                (error.response &&
                    error.response.data &&
                    error.response.data.message) ||
                error.message ||
                error.toString();
            return thunkAPI.rejectWithValue(message);
        }
    }
);

export const invoiceSlice = createSlice({
    name: 'invoice',
    initialState,
    reducers: {
        reset: (state) => {
            state.isLoading = false;
            state.isSuccess = false;
            state.isError = false;
            state.message = '';
        },
    },
    extraReducers: (builder) => {
        builder
            .addCase(createInvoice.pending, (state) => {
                state.isLoading = true;
            })
            .addCase(createInvoice.fulfilled, (state, action) => {
                state.isLoading = false;
                state.isSuccess = true;
                state.invoices.push(action.payload);
            })
            .addCase(createInvoice.rejected, (state, action) => {
                state.isLoading = false;
                state.isError = true;
                state.message = action.payload;
            })
            .addCase(getInvoices.pending, (state) => {
                state.isLoading = true;
            })
            .addCase(getInvoices.fulfilled, (state, action) => {
                state.isLoading = false;
                state.isSuccess = true;
                state.invoices = action.payload;
            })
            .addCase(getInvoices.rejected, (state, action) => {
                state.isLoading = false;
                state.isError = true;
                state.message = action.payload;
            })
            .addCase(deleteInvoice.pending, (state) => {
                state.isLoading = true;
            })
            .addCase(deleteInvoice.fulfilled, (state, action) => {
                state.isLoading = false;
                state.isSuccess = true;
                state.invoices = state.invoices.filter(
                    (invoice) => invoice._id !== action.payload.id
                );
            })
            .addCase(deleteInvoice.rejected, (state, action) => {
                state.isLoading = false;
                state.isError = true;
                state.message = action.payload;
            })
            .addCase(updateInvoiceStatus.fulfilled, (state, action) => {
                // Update the changed invoice in the list
                const index = state.invoices.findIndex(inv => inv._id === action.payload._id);
                if (index !== -1) {
                    state.invoices[index] = action.payload;
                }
            });
    },
});

export const { reset } = invoiceSlice.actions;
export default invoiceSlice.reducer;
