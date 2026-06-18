import { api } from "./axios";

export const adminApi = {
  getDashboardStats: () => api.get("/admin/dashboard/stats").then(res => res.data?.data || res.data || res),
  getUsers: (params) => api.get("/admin/users", { params }).then(res => res.data?.data || res.data || res),
  getCompanies: () => api.get("/admin/companies").then(res => res.data?.data || res.data || res),
  getColleges: () => api.get("/admin/colleges").then(res => res.data?.data || res.data || res),
  createUser: (data) => api.post("/admin/users", data).then(res => res.data?.data || res.data || res),
  updateUser: (id, data) => api.put(`/admin/users/${id}`, data).then(res => res.data?.data || res.data || res),
  deleteUser: (id) => api.delete(`/admin/users/${id}`).then(res => res.data?.data || res.data || res),
  resetUserPassword: (id) => api.post(`/admin/users/${id}/reset-password`).then(res => res.data?.data || res.data || res),
  updateUserStatus: (id, data) => api.patch(`/admin/users/${id}/status`, data).then(res => res.data?.data || res.data || res),
  getActiveSessions: (params) => api.get("/admin/sessions", { params }).then(res => res.data?.data || res.data || res),
  getSettings: () => api.get("/admin/settings").then(res => res.data?.data || res.data || res),
  updateSettings: (data) => api.put("/admin/settings", data).then(res => res.data?.data || res.data || res),

  getAssessments: (params) => api.get("/admin/assessments", { params }).then(res => res.data?.data || res.data || res),
  createAssessment: (data) => api.post("/admin/assessments", data).then(res => res.data?.data || res.data || res),
  updateAssessment: (id, data) => api.put(`/admin/assessments/${id}`, data).then(res => res.data?.data || res.data || res),
  deleteAssessment: (id) => api.delete(`/admin/assessments/${id}`).then(res => res.data?.data || res.data || res),

  getQuestions: (assessmentId) => api.get(`/admin/assessments/${assessmentId}/questions`).then(res => res.data?.data || res.data || res),
  createQuestion: (assessmentId, data) => api.post(`/admin/assessments/${assessmentId}/questions`, data).then(res => res.data?.data || res.data || res),
  updateQuestion: (id, data) => api.put(`/admin/questions/${id}`, data).then(res => res.data?.data || res.data || res),
  deleteQuestion: (id) => api.delete(`/admin/questions/${id}`).then(res => res.data?.data || res.data || res),

  getAuditLogs: (params) => api.get("/admin/audit-logs", { params }).then(res => res.data?.data || res.data || res),
  getProctoringQueue: (params) => api.get("/admin/proctoring", { params }).then(res => res.data?.data || res.data || res),

  getAccessRequests: (params) => api.get("/admin/access-requests", { params }).then(res => res.data?.data || res.data || res),
  getAccessRequest: (id) => api.get(`/admin/access-requests/${id}`).then(res => res.data?.data || res.data || res),
  approveAccessRequest: (id) => api.post(`/admin/access-requests/${id}/approve`).then(res => res.data?.data || res.data || res),
  rejectAccessRequest: (id, reason) => api.post(`/admin/access-requests/${id}/reject`, { reason }).then(res => res.data?.data || res.data || res),
};
