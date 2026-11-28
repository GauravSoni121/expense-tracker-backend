
import api from "./axiosInstance";

export const getExpenses = () =>
  api.get("/api/expenses/findAll");

export const getExpenseById = (id) =>
  api.get(`/api/expenses/find/${id}`);

export const createExpense = (data) =>
  api.post("/api/expenses/create", data);

export const updateExpense = (id, data) =>
  api.put(`/api/expenses/update/${id}`, data);

export const deleteExpense = (id) =>
  api.delete(`/api/expenses/delete/${id}`);
