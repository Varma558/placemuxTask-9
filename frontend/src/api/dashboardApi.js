import { api } from "./axios";

export const dashboardApi = {
  get: () => api.get("/dashboard/me").then(res => res.data?.data || res.data || res),
  passport: () => api.get("/passport/me").then(res => res.data?.data || res.data || res),
  recommendations: () => api.get("/recommendation/me").then(res => res.data?.data || res.data || res),
  scores: () => api.get("/score/me").then(res => res.data?.data || res.data || res)
};
