import { api } from "./axios";

export const companyApi = {
  getDashboard: () => api.get("/company/dashboard").then(res => res.data?.data || res.data || res),
  
  getJobs: (params) => api.get("/company/jobs", { params }).then(res => res.data?.data || res.data || res),
  getJobById: (id) => api.get(`/company/jobs/${id}`).then(res => res.data?.data || res.data || res),
  createJob: (data) => api.post("/company/jobs", data).then(res => res.data?.data || res.data || res),
  updateJob: (id, data) => api.put(`/company/jobs/${id}`, data).then(res => res.data?.data || res.data || res),
  deleteJob: (id) => api.delete(`/company/jobs/${id}`).then(res => res.data?.data || res.data || res),
  updateJobStatus: (id, status) => api.patch(`/company/jobs/${id}/status`, { status }).then(res => res.data?.data || res.data || res),

  // Candidates
  getCandidates: (params) => api.get("/company/candidates", { params }).then(res => res.data?.data || res.data || res),
  getCandidateProfile: (id) => api.get(`/company/candidates/${id}`).then(res => res.data?.data || res.data || res),
  
  // Applications
  updateApplicationStatus: (id, status) => api.patch(`/company/applications/${id}/status`, { status }).then(res => res.data?.data || res.data || res),
};
