import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

interface ExpenseLog {
  id: number;
  employeeId: number;
  missionId: number;
  accommodationAmount: number;
  mealsAmount: number;
  transportAmount: number;
  accommodationFile: string;
  mealsFile: string;
  status: string;
  transportFile: string;
  description: string;
  date: string;
}

const initialState = {
  loading: false,
  success: false,
  error: null as string | null,
  message: null as string | null,
  expenseLogs: [] as ExpenseLog[],
  expenseLog: null as ExpenseLog | null,
};

export const uploadExpenseLog = createAsyncThunk(
  "expenseLogs/upload",
  async (expenseData: FormData, { rejectWithValue }) => {
    try {
      const res = await axios.post(
        `${API_BASE_URL}/expenselog`,
        expenseData,
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`,
            "Content-Type": "multipart/form-data",
          },
        }
      );
      return res.data;
    } catch (error: any) {
      console.error("Upload expense error details:", error.response?.data);
      return rejectWithValue(
        error.response?.data?.message || error.message || "Something went wrong"
      );
    }
  }
);

export const fetchExpenseLogsByMissionId = createAsyncThunk(
  "expenseLogs/fetchByMission",
  async (missionId: string, { rejectWithValue }) => {
    try {
      const res = await axios.get(
        `${API_BASE_URL}/expenselogs/mission/${missionId}`,
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
        }
      );
      return res.data;
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.message || "Something went wrong"
      );
    }
  }
);

export const deleteExpenseLog = createAsyncThunk(
  "expenseLogs/delete",
  async (expenseId: string, { rejectWithValue }) => {
    try {
      const res = await axios.delete(
        `${API_BASE_URL}/expenselog/${expenseId}`,
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
        }
      );
      return res.data;
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.message || "Something went wrong"
      );
    }
  }
);

const expenseLogsSlice = createSlice({
  name: "expenseLogs",
  initialState,
  reducers: {
    clearState: (state) => {
      state.loading = false;
      state.success = false;
      state.error = null;
      state.message = null;
      state.expenseLog = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(uploadExpenseLog.pending, (state) => {
        state.loading = true;
        state.error = null;
        state.message = null;
      })
      .addCase(uploadExpenseLog.fulfilled, (state, action) => {
        state.loading = false;
        state.success = true;
        state.expenseLogs =
          action.payload.data ||
          action.payload.expenseLogs ||
          action.payload ||
          [];
        state.message =
          action.payload.message || "Expense log uploaded successfully";
      })
      .addCase(uploadExpenseLog.rejected, (state, action) => {
        state.loading = false;
        state.error =
          (action.payload as string) || "Failed to upload expense log";
      })
      .addCase(fetchExpenseLogsByMissionId.pending, (state) => {
        state.loading = true;
        state.error = null;
        state.message = null;
      })
      .addCase(fetchExpenseLogsByMissionId.fulfilled, (state, action) => {
        state.loading = false;
        state.success = true;
        state.expenseLogs = action.payload.data || [];
      })
      .addCase(fetchExpenseLogsByMissionId.rejected, (state, action) => {
        state.loading = false;
        state.error =
          (action.payload as string) ||
          "Failed to fetch expense logs for the mission";
      })
      .addCase(deleteExpenseLog.pending, (state) => {
        state.loading = true;
        state.error = null;
        state.message = null;
      })
      .addCase(deleteExpenseLog.fulfilled, (state, action) => {
        state.loading = false;
        state.success = true;
        state.expenseLogs = state.expenseLogs.filter(
          (exp) => exp.id !== Number(action.meta.arg)
        );
        state.message =
          action.payload.message || "Expense log deleted successfully";
      })
      .addCase(deleteExpenseLog.rejected, (state, action) => {
        state.loading = false;
        state.error =
          (action.payload as string) || "Failed to delete expense log";
      });
  },
});

export const { clearState } = expenseLogsSlice.actions;
export default expenseLogsSlice.reducer;