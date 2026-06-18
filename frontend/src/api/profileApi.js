import { api } from "./axios";

export const profileApi = {
  get: () => api.get("/profile/me").then(res => res.data?.data || res.data || res),
  update: (payload) => api.put("/profile/me", payload).then(res => res.data?.data || res.data || res),
  uploadResume: (resumeUrl) => api.post("/profile/resume", { resumeUrl }).then(res => res.data?.data || res.data || res),
  uploadResumeFile: (file) => {
    const form = new FormData();
    form.append("resume", file);
    return api.post("/profile/resume/upload", form, { headers: { "Content-Type": "multipart/form-data" } }).then(res => res.data?.data || res.data || res);
  },
  uploadAvatarFile: (file) => {
    const form = new FormData();
    form.append("avatar", file);
    return api.post("/profile/avatar", form, { headers: { "Content-Type": "multipart/form-data" } }).then(res => res.data?.data || res.data || res);
  }
};
