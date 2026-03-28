import { configureStore } from "@reduxjs/toolkit";
import { apiSlice } from "../app/api/apiEntry";
import companyReducer from "./companyRedux/companySlice";
import actionReducer from "./companyRedux/actionSlice";
import profileReducer from "./profileSlice";
import missionsReducer from "./EmployeeRedux/EmpMissions";
import expenseLogsReducer from "./EmployeeRedux/ExpenseLogs";
import dailyReportReducer from "./EmployeeRedux/DailyReport";

export const store = configureStore({
  reducer: {
    [apiSlice.reducerPath]: apiSlice.reducer,
    company: companyReducer,
    adminAction: actionReducer,
    profile: profileReducer,
    EmployeeMissions: missionsReducer,
    ExpenseLogs: expenseLogsReducer,
    DailyReports: dailyReportReducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware().concat(apiSlice.middleware),
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;