import axios from "axios";

const API_BASE_URL = window.location.hostname.endsWith(".devtunnels.ms")
  ? "https://9rl326p9-8000.inc1.devtunnels.ms"
  : "http://127.0.0.1:8000";

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000,
});

export const getStocks = async () => {
  const response = await api.get("/stocks");
  return response.data;
};

export const getStockHistory = async (symbol) => {
  const response = await api.get(
    `/stocks/${encodeURIComponent(symbol)}/history`
  );
  return response.data;
};

// Get saved learning progress
export const getLearningProgress = async () => {
  const response = await api.get("/learning-progress");
  return response.data;
};

// Save learning progress
export const saveLearningProgress = async (progress) => {
  const response = await api.put("/learning-progress", progress);
  return response.data;
};

export default api;