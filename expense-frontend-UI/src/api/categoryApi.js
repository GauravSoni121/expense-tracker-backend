
import api from "./axiosInstance";

export const getCategories = () =>
  api.get("/api/categories/all");

export const createCategory = (data) =>
  api.post("/api/categories", data);

export const updateCategory = (id, data) =>
  api.put(`/api/categories/updated/${id}`, data);

export const deleteCategory = (id) =>
  api.delete(`/api/categories/delete/${id}`);
