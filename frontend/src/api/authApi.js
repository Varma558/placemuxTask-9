import { api } from "./axios";

export const authApi = {
  register: (payload) => api.post("/auth/register", payload).then(res => res.data?.data || res.data || res),
  login: (payload) => api.post("/auth/login", payload).then(res => res.data?.data || res.data || res),
  verifyOtp: (payload) => api.post("/auth/verify-otp", payload).then(res => res.data?.data || res.data || res),
  resendOtp: (payload) => api.post("/auth/resend-otp", payload).then(res => res.data?.data || res.data || res),
  forgotPassword: (payload) => api.post("/auth/forgot-password", payload).then(res => res.data?.data || res.data || res),
  verifyResetOtp: (payload) => api.post("/auth/verify-reset-otp", payload).then(res => res.data?.data || res.data || res),
  resetPassword: (payload) => api.post("/auth/reset-password", payload).then(res => res.data?.data || res.data || res),
  me: () => api.get("/auth/me").then(res => res.data?.data || res.data || res),
  logout: () => api.post("/auth/logout"),
  requestAccess: (type, payload) => api.post(`/access-request/${type.toLowerCase()}`, payload).then(res => res.data?.data || res.data || res)
};
