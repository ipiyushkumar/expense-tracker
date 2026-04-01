/**
 * @file App.jsx
 * @description Root application component.
 *
 * Responsibilities:
 * - Owns the top-level state: expense list, summary totals, form visibility.
 * - Fetches data from the Express API on mount and after every mutation.
 * - Passes callbacks down to child components for CRUD operations.
 * - Manages a lightweight in-memory toast notification system.
 */

import React, { useState, useEffect, useCallback } from 'react';
import Header from './components/Header';
import Dashboard from './components/Dashboard';
import ExpenseList from './components/ExpenseList';
import ExpenseForm from './components/ExpenseForm';
import { getExpenses, getSummary, createExpense, updateExpense, deleteExpense } from './api/expenses';
import styles from './App.module.css';

// ─── Toast System ──────────────────────────────────────────────────────────────

/**
 * Custom hook that manages an auto-expiring list of toast notifications.
 * Each toast disappears after 3.5 seconds.
 *
 * @returns {{ toasts: Array, addToast: Function }}
 */
function useToast() {
  const [toasts, setToasts] = useState([]);

  const addToast = useCallback((message, type = 'info') => {
    const id = Date.now();
    setToasts(prev => [...prev, { id, message, type }]);
    // Auto-remove after 3.5 s
    setTimeout(() => setToasts(prev => prev.filter(t => t.id !== id)), 3500);
  }, []);

  return { toasts, addToast };
}

/** Maps toast severity to a simple icon character */
const TOAST_ICONS = {
  success: '✓',
  error: '✕',
  info: 'ℹ',
};

// ─── Root Component ────────────────────────────────────────────────────────────

export default function App() {
  // ── State ──────────────────────────────────────────────────
  const [expenses, setExpenses]             = useState([]);          // All transactions from the API
  const [summary, setSummary]               = useState(null);         // Aggregated totals
  const [loadingList, setLoadingList]       = useState(true);         // Skeleton state for list
  const [loadingSummary, setLoadingSummary] = useState(true);         // Skeleton state for cards
  const [showForm, setShowForm]             = useState(false);         // Modal visibility
  const [editTarget, setEditTarget]         = useState(null);          // Transaction being edited (null = add mode)

  const { toasts, addToast } = useToast();

  // ── Data Fetching ──────────────────────────────────────────

  /**
   * Fetches both the transaction list and the summary in parallel.
   * Called on mount and after every create / update / delete.
   */
  const fetchAll = useCallback(async () => {
    setLoadingList(true);
    setLoadingSummary(true);
    try {
      const [expData, sumData] = await Promise.all([getExpenses(), getSummary()]);
      setExpenses(expData);
      setSummary(sumData);
    } catch {
      addToast('Failed to load data. Is the backend running?', 'error');
    } finally {
      setLoadingList(false);
      setLoadingSummary(false);
    }
  }, [addToast]);

  // Fetch on initial render
  useEffect(() => { fetchAll(); }, [fetchAll]);

  // ── CRUD Handlers ──────────────────────────────────────────

  /** Opens the form modal in "add" mode */
  const handleAdd = () => {
    setEditTarget(null);
    setShowForm(true);
  };

  /**
   * Opens the form modal pre-populated with an existing transaction.
   * @param {Object} expense - The transaction document to edit.
   */
  const handleEdit = (expense) => {
    setEditTarget(expense);
    setShowForm(true);
  };

  /**
   * Prompts the user to confirm, then deletes a transaction by ID.
   * @param {string} id - MongoDB _id of the transaction.
   */
  const handleDelete = async (id) => {
    if (!window.confirm('Delete this transaction?')) return;
    try {
      await deleteExpense(id);
      addToast('Transaction deleted.', 'success');
      fetchAll(); // Re-sync list + summary
    } catch {
      addToast('Failed to delete transaction.', 'error');
    }
  };

  /**
   * Called by ExpenseForm on successful submission.
   * Differentiates between create and update based on editTarget.
   * @param {Object} data - Validated form payload from ExpenseForm.
   */
  const handleFormSubmit = async (data) => {
    if (editTarget) {
      await updateExpense(editTarget._id, data);
      addToast('Transaction updated!', 'success');
    } else {
      await createExpense(data);
      addToast('Transaction added!', 'success');
    }
    // Close modal and re-fetch
    setShowForm(false);
    setEditTarget(null);
    fetchAll();
  };

  // ── Render ─────────────────────────────────────────────────
  return (
    <div className={styles.root}>
      {/* Sticky top navigation */}
      <Header onAddClick={handleAdd} />

      <main className={styles.main}>
        <div className={styles.inner}>

          {/* Page heading + refresh icon */}
          <div className={styles.pageHeader}>
            <div>
              <h2 className={styles.pageTitle}>Overview</h2>
              <p className={styles.pageSub}>Track your income and expenses in one place.</p>
            </div>
            <button
              id="refresh-btn"
              className="btn-icon"
              title="Refresh data"
              onClick={fetchAll}
              style={{ width: 38, height: 38 }}
            >
              {/* Refresh / reload SVG icon */}
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="23 4 23 10 17 10" />
                <path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10" />
              </svg>
            </button>
          </div>

          {/* Summary cards: Balance / Income / Expenses */}
          <Dashboard summary={summary} loading={loadingSummary} />

          {/* Filterable, sortable transaction list */}
          <ExpenseList
            expenses={expenses}
            loading={loadingList}
            onEdit={handleEdit}
            onDelete={handleDelete}
          />
        </div>
      </main>

      {/* Add / Edit modal — conditionally rendered */}
      {showForm && (
        <ExpenseForm
          initialData={editTarget}
          onSubmit={handleFormSubmit}
          onClose={() => { setShowForm(false); setEditTarget(null); }}
        />
      )}

      {/* Toast notification stack */}
      <div className="toast-container">
        {toasts.map(t => (
          <div key={t.id} className={`toast ${t.type}`}>
            <span>{TOAST_ICONS[t.type]}</span>
            {t.message}
          </div>
        ))}
      </div>
    </div>
  );
}
