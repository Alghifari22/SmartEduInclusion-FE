import axios from "axios";
import { clearSession, getStoredToken } from "../utils/authStorage";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL,
  headers: { "Content-Type": "application/json" },
});

api.interceptors.request.use((config) => {
  const token = getStoredToken();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (res) => res,
  (err) => {
    const isLoginRequest = err.config?.url?.includes("/auth/login");

    if (err.response?.status === 401 && !isLoginRequest) {
      clearSession();
      window.location.href = "/login";
    }
    return Promise.reject(err);
  },
);

export const authAPI = {
  login: (email, password) =>
    api.post("/auth/login", { email, password }, { withCredentials: true }),
  logout: () => api.post("/auth/logout", null, { withCredentials: true }),
  me: () => api.get("/auth/me", { withCredentials: true }),
};

export const staffDashboardAPI = {
  get: () => api.get("/dashboard/staffTU"),
};

export const teacherDashboardAPI = {
  get: () => api.get("/dashboard/guru"),
};

export const studentDashboardAPI = {
  get: () => api.get("/dashboard/siswa"),
};

export const parentDashboardAPI = {
  get: (idPengguna) =>
    api.get(`/dashboard/orang-tua?id_pengguna=${idPengguna}`),
};

export const studentMaterialsAPI = {
  list: (params) => api.get("/siswa/materi", { params }),
  detail: (code) => api.get(`/materi/${code}/detail`),
  updateProgress: (code, page) =>
    api.put(`/materi/${code}/progress`, { halaman_terakhir: page }),
};

export const studentExercisesAPI = {
  list: (params) => api.get("/siswa/soal", { params }),
  progress: (code) => api.get(`/siswa/progress/${code}`),
  detail: (code) => api.get(`/latihan/${code}`),
  saveAnswer: (questionCode, answer) =>
    api.post("/latihan/jawab", { kode_soal: questionCode, jawaban: answer }),
  updateProgress: (code, page) =>
    api.post(`/siswa/update/${code}/progress`, { halaman_terakhir: page }),
  finish: (code) => api.post(`/latihan/${code}/selesai`),
};

const crudAPI = (path) => ({
  list: () => api.get(path, { params: { page: 1, per_page: 100 } }),
  create: (data) => api.post(path, data),
  update: (id, data) => api.put(`${path}/${id}`, data),
  remove: (id) => api.delete(`${path}/${id}`),
});

export const usersAPI = crudAPI("/users");
export const classesAPI = crudAPI("/kelas");
export const subjectsAPI = crudAPI("/mapel");
export const modulesAPI = crudAPI("/modul");
export const materialsAPI = {
  ...crudAPI("/materi"),
  detail: (id) => api.get(`/materi/${id}`),
};
async function uploadMaterialImage(detailId, file) {
  if (!(file instanceof File)) return null;
  const formData = new FormData();
  formData.append("gambar", file);
  return api.post(`/detail-materi/${detailId}/gambar`, formData, { headers: { "Content-Type": "multipart/form-data" } });
}

function materialDetailPayload(data) {
  const payload = { ...data };
  delete payload.gambar_baru;
  return payload;
}

export const materialDetailsAPI = {
  list: (materialId) => api.get(`/materi/${materialId}/details`),
  create: async (materialId, data) => {
    const response = await api.post(`/materi/${materialId}/details`, materialDetailPayload(data));
    await uploadMaterialImage(response.data?.data?.kode_detail_materi, data.gambar_baru);
    return response;
  },
  update: async (id, data) => {
    const response = await api.put(`/detail-materi/${id}`, materialDetailPayload(data));
    await uploadMaterialImage(id, data.gambar_baru);
    return response;
  },
  remove: (id) => api.delete(`/detail-materi/${id}`),
};

export const teacherReportsAPI = {
  get: (params) => api.get("/laporan/guru", { params }),
};

async function uploadQuestionImage(questionId, file) {
  if (!(file instanceof File)) return null;
  const formData = new FormData();
  formData.append("gambar", file);
  return api.post(`/soal/${questionId}/gambar`, formData, { headers: { "Content-Type": "multipart/form-data" } });
}

function questionPayload(data) {
  const payload = { ...data };
  delete payload.gambar_baru;
  return payload;
}

export const questionsAPI = {
  list: () => api.get("/soal"),
  create: async (data) => {
    const response = await api.post("/soal", questionPayload(data));
    await uploadQuestionImage(response.data?.data?.kode_soal, data.gambar_baru);
    return response;
  },
  update: async (id, data) => {
    const response = await api.put(`/soal/${id}`, questionPayload(data));
    await uploadQuestionImage(id, data.gambar_baru);
    return response;
  },
  remove: (id) => api.delete(`/soal/${id}`),
};
