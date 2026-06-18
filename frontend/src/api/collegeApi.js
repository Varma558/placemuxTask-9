import { api } from "./axios";

export const collegeApi = {
  getDashboard: async () => {
    const res = await api.get("/college/dashboard");
    return res.data;
  },
  
  getStudents: async (params) => {
    const res = await api.get("/college/students", { params });
    return res.data;
  },
  
  getStudentById: async (id) => {
    const res = await api.get(`/college/students/${id}`);
    return res.data;
  },
  
  verifyStudent: async (id, data) => {
    const res = await api.put(`/college/students/${id}/verify`, data);
    return res.data;
  },

  // Placement Tracking
  getPlacements: () => api.get("/college/placements").then(res => res.data.data.placements),
  createOffPlatformPlacement: (data) => api.post("/college/placements/off-platform", data).then(res => res.data.data.placement),
  deleteOffPlatformPlacement: (id) => api.delete(`/college/placements/off-platform/${id}`).then(res => res.data?.data || res.data || res),

  // Analytics
  getAnalyticsOverview: () => api.get("/college/analytics/overview").then(res => res.data.data),
  getAssessmentMonitoring: () => api.get("/college/analytics/assessments").then(res => res.data.data),
  getRecruiterActivity: () => api.get("/college/analytics/recruiter-activity").then(res => res.data.data.activity)
};
