import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";

interface MissionState {
  loading: boolean;
  success: boolean;
  error: string | null;
  message: string | null;
  missions?: any[];
  mission?: any | null;
}

const initialState: MissionState = {
  loading: false,
  success: false,
  error: null,
  message: null,
  missions: [],
  mission: null,
};

// Async thunk for fetching employee missions
export const fetchEmployeeMissions = createAsyncThunk(
  "missions/fetchAll",
  async (_, { rejectWithValue }) => {
    try {
      const res = await axios.get("http://localhost:5000/api/missions/employee", {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
      });
      return res.data;
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.message || "Something went wrong"
      );
    }
  }
);

export const fetchFinanceManagerMissions = createAsyncThunk(
  "missions/fetchFinanceManager",
  async (_, { rejectWithValue }) => {
    try {
      const token = localStorage.getItem("token");

      const response = await axios.get(
        "http://localhost:5000/api/missions/finance-manager",
        {
          headers: {
            Authorization: `Bearer ${token}`,
            Accept: "application/json",
          },
        }
      );

      const missions = response.data?.data || [];

      const formatted = missions.map((mission: any) => {
        // ✅ Find the latest action for this mission
        const latestAction =
          mission.actions && mission.actions.length > 0
            ? mission.actions[mission.actions.length - 1]
            : null;

        return {
          ...mission,
          actionId: latestAction?.id || mission.actionId || null, // ✅ always define it
        };
      });

      return { data: formatted };
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to fetch finance missions"
      );
    }
  }
);


export const deleteMission = createAsyncThunk(
  "missions/deleteMission",
  async (id: string, { rejectWithValue }) => {
    try {
      await axios.delete(`http://localhost:5000/api/actions/action/${id}`);
      return id; // return deleted mission id for updating state
    } catch (error: any) {
      return rejectWithValue(error.response?.data || "Failed to delete mission");
    }
  }
);

// EmployeeRedux/EmpMissions.ts
export const approveMissionByFinance = createAsyncThunk<
  any, // response type
  {
    actionId: string;
    accommodationAmount: number;
    transportAmount: number;
    dailyAllowanceAmount: number;
    comment: string;
  },
  { rejectValue: string }
>(
  "missions/approveMissionByFinance",
  async (payload, { rejectWithValue }) => {
    try {
      const response = await axios.patch(
        `http://localhost:5000/api/actions/action/${payload.actionId}`,
        {
          action: "Approve",
          accommodationAmount: payload.accommodationAmount,
          transportAmount: payload.transportAmount,
          dailyAllowanceAmount: payload.dailyAllowanceAmount,
          comment: payload.comment,
        },
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
        }
      );
      return response.data;
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.message || "Approval failed"
      );
    }
  }
);




export const rejectMissionByFinance = createAsyncThunk(
  "missions/financeReject",
  async (id: string, { rejectWithValue }) => {
    try {
      const response = await axios.put(`/api/missions/${id}/finance-reject`);
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || "Failed to reject");
    }
  }
);


const missionsSlice = createSlice({
  name: "missions",
  initialState,
  reducers: {
    clearState: (state) => {
      state.loading = false;
      state.success = false;
      state.error = null;
      state.message = null;
      state.mission = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // Employee Missions
      .addCase(fetchEmployeeMissions.pending, (state) => {
        state.loading = true;
        state.error = null;
        state.message = null;
      })
      .addCase(fetchEmployeeMissions.fulfilled, (state, action) => {
        state.loading = false;
        state.success = true;
        state.missions = action.payload.data || [];
      })
      .addCase(fetchEmployeeMissions.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })

      // ✅ Finance Manager Missions
      .addCase(fetchFinanceManagerMissions.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchFinanceManagerMissions.fulfilled, (state, action) => {
        state.loading = false;
        state.success = true;
        state.missions = action.payload.data || [];
      })
      .addCase(fetchFinanceManagerMissions.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });
  },
});

export const { clearState } = missionsSlice.actions;
export default missionsSlice.reducer;
