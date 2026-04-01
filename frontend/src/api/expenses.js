/**
 * @file expenses.js  (frontend/src/api/)
 * @description Axios-based API client for the /api/expenses backend endpoints.
 *
 * All functions return the response data directly (not the full Axios response)
 * and will throw on non-2xx HTTP status so callers can catch errors uniformly.
 *
 * The `/api` prefix is proxied to http://localhost:5000 in development
 * via vite.config.js, and served by the same Express process in production.
 */

import axios from 'axios';

/** Base URL for all expense-related API calls */
const API_BASE = '/api/expenses';

/**
 * Fetch all transactions, optionally filtered by type / category / date range.
 *
 * @param {Object} params - Optional query parameters.
 * @param {string} [params.type]      - Filter by 'income' or 'expense'.
 * @param {string} [params.category]  - Filter by category name.
 * @param {string} [params.startDate] - ISO date string for range start.
 * @param {string} [params.endDate]   - ISO date string for range end.
 * @returns {Promise<Array>} Array of expense documents sorted by date desc.
 */
export const getExpenses = (params = {}) =>
  axios.get(API_BASE, { params }).then((res) => res.data);

/**
 * Fetch aggregated summary totals (income, expense, balance).
 *
 * @returns {Promise<{income: number, expense: number, balance: number}>}
 */
export const getSummary = () =>
  axios.get(`${API_BASE}/summary`).then((res) => res.data);

/**
 * Create a new income or expense transaction.
 *
 * @param {Object} data - The transaction payload.
 * @param {string} data.title     - Human-readable title.
 * @param {number} data.amount    - Positive monetary amount.
 * @param {string} data.type      - 'income' | 'expense'.
 * @param {string} data.category  - Category name.
 * @param {string} [data.date]    - ISO date string (defaults to now).
 * @param {string} [data.note]    - Optional memo.
 * @returns {Promise<Object>} The created document from MongoDB.
 */
export const createExpense = (data) =>
  axios.post(API_BASE, data).then((res) => res.data);

/**
 * Update an existing transaction by its MongoDB ObjectId.
 *
 * @param {string} id   - MongoDB document _id.
 * @param {Object} data - Partial or full transaction fields to update.
 * @returns {Promise<Object>} The updated document.
 */
export const updateExpense = (id, data) =>
  axios.put(`${API_BASE}/${id}`, data).then((res) => res.data);

/**
 * Permanently delete a transaction.
 *
 * @param {string} id - MongoDB document _id.
 * @returns {Promise<{message: string}>} Confirmation message.
 */
export const deleteExpense = (id) =>
  axios.delete(`${API_BASE}/${id}`).then((res) => res.data);
