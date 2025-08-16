import axios, {type AxiosInstance} from "axios";

const api: AxiosInstance = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:8000/api",
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
    "Accept": "application/json",
  },
});

// Ajout d'un intercepteur pour inclure le token dans les requêtes
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if(token){
    config.headers.Authorization = "Bearer ${token}"
  }
  return config
});

// Intercepteur pour gérer les erreurs globalement
api.interceptors.response.use((response) => response, (error) => {
  if(error.response?.status === 401){
    // Token expiré -> rediriger vers login
    localStorage.removeItem("token");
    window.location.href = "/login";
  }
  return Promise.reject(error);
})

export default api;
