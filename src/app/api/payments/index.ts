import { apiSlice } from "../apiEntry";

export const paymentApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    createPayment: builder.mutation<any, any>({
      query: (data) => ({
        url: "/payments",
        method: "POST",
        body: data,
      }),
    }),

    getPayments: builder.query<any, void>({
      query: () => ({
        url: "/payments",
        method: "GET",
      }),
    }),

    getPaymentById: builder.query<any, string | number>({
      query: (id) => ({
        url: `/payments/${id}`,
        method: "GET",
      }),
    }),

    getPaymentsByMissionId: builder.query<any, string | number>({
      query: (missionId) => ({
        url: `/payments/mission/${missionId}`,
        method: "GET",
      }),
    }),

    initiateMobileMoneyPayment: builder.mutation<any, string | number>({
      query: (id) => ({
        url: `/payments/${id}/initiate-mobile-money`,
        method: "POST",
      }),
    }),

    handleMtnCallback: builder.mutation<any, any>({
      query: (data) => ({
        url: "/payments/callbacks/mtn",
        method: "POST",
        body: data,
      }),
    }),
  }),
});

export const {
  useCreatePaymentMutation,
  useGetPaymentsQuery,
  useGetPaymentByIdQuery,
  useGetPaymentsByMissionIdQuery,
  useInitiateMobileMoneyPaymentMutation,
  useHandleMtnCallbackMutation,
} = paymentApi;