import { api } from "./axios";

export const assessmentApi = {
  list: () => api.get("/assessment").then((res) => res.data?.data || res.data || res),
  start: (assessmentId) => api.post("/session/start", { assessmentId }).then((res) => res.data?.data || res.data || res),
  session: (sessionId) => api.get(`/session/${sessionId}`).then((res) => res.data?.data || res.data || res),
  next: (sessionId) => api.get(`/session/${sessionId}/next-question`).then((res) => res.data?.data || res.data || res),
  answer: (sessionId, payload) => api.post(`/session/${sessionId}/answer`, payload).then((res) => res.data?.data || res.data || res),
  proctor: (sessionId, payload) => api.post(`/session/${sessionId}/proctoring-event`, payload).then((res) => res.data?.data || res.data || res),
  sendFrame: (sessionId, payload) => api.post(`/session/${sessionId}/proctoring-frame`, payload).then((res) => res.data?.data || res.data || res),
  submit: (sessionId) => api.post(`/session/${sessionId}/submit`).then((res) => res.data?.data || res.data || res)
};
