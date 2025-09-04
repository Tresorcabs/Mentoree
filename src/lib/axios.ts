import axios, { type AxiosInstance } from "axios";

const api: AxiosInstance = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:8000/api/",
  //withCredentials: true,
  // headers: {
  //   "Content-Type": "application/json",
  //   "Accept": "application/json",
  // },
});

// Intercepteur : ajoute le token dans les headers
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("access");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;  // ✅ interpolation corrigée
  }
  return config;
});

// Gestion des erreurs globales
// api.interceptors.response.use(
//   (response) => response,
//   (error) => {
//     if (error.response?.status === 401) {
//       localStorage.removeItem("access");
//       window.location.href = "/login";
//     }
//     return Promise.reject(error);
//   }
// );

export default api;
