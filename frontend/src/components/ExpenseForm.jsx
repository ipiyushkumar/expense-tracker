/**
 * @file ExpenseForm.jsx
 * @description Modal form for adding or editing a transaction (income or expense).
 *
 * Behaviour:
 * - If `initialData` is provided, the form opens in "edit" mode pre-filled.
 * - If `initialData` is null/undefined, it opens in "add" mode with defaults.
 * - Switching the type toggle (Income ↔ Expense) resets the category dropdown
 *   to the first option of the newly selected type's category list.
 * - Client-side validation runs before calling `onSubmit`.
 *
 * @param {Object}    props
 * @param {Function}  props.onSubmit     - Async callback receiving validated form data.
 * @param {Function}  props.onClose      - Called when the modal should be dismissed.
 * @param {Object}    [props.initialData] - Expense document to pre-fill (edit mode).
 */

import React, { useState, useEffect } from 'react';
import styles from './ExpenseForm.module.css';

// ─── Category Lists ────────────────────────────────────────────────────────────

/** Categories shown when type === 'income' */
const INCOME_CATEGORIES  = ['Salary', 'Freelance', 'Investment', 'Gift', 'Bonus', 'Other'];

/** Categories shown when type === 'expense' */
const EXPENSE_CATEGORIES = ['Food', 'Transport', 'Bills', 'Shopping', 'Entertainment', 'Health', 'Education', 'Other'];

/** Default form values for "add" mode */
const defaultForm = {
  title:    '',
  amount:   '',
  type:     'expense',
  category: 'Food',
  date:     new Date().toISOString().split('T')[0], // Today in YYYY-MM-DD
  note:     '',
};

// ─── Component ────────────────────────────────────────────────────────────────

export default function ExpenseForm({ onSubmit, onClose, initialData }) {
  const isEdit = !!initialData; // True when editing an existing record

  // ── Form state ─────────────────────────────────────────────
  const [form, setForm]       = useState(defaultForm);
  const [loading, setLoading] = useState(false);  // Submit in progress
  const [error, setError]     = useState('');      // Validation / API error message

  /**
   * When the modal opens or initialData changes, sync form state.
   * For edit mode: convert the ISO date string to YYYY-MM-DD for the <input type="date">.
   */
  useEffect(() => {
    if (initialData) {
      setForm({
        title:    initialData.title    || '',
        amount:   initialData.amount   ?.toString() || '',
        type:     initialData.type     || 'expense',
        category: initialData.category || 'Food',
        date:     initialData.date
          ? new Date(initialData.date).toISOString().split('T')[0]
          : new Date().toISOString().split('T')[0],
        note:     initialData.note || '',
      });
    } else {
      setForm(defaultForm); // Reset for add mode
    }
  }, [initialData]);

  /** Currently available category options based on selected type */
  const categories = form.type === 'income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;

  // ── Handlers ───────────────────────────────────────────────

  /**
   * Generic change handler for all controlled inputs.
   * When the type field changes, also resets category if the current value
   * is not valid for the new type's category list.
   *
   * @param {React.ChangeEvent} e
   */
  function handleChange(e) {
    const { name, value } = e.target;
    setForm(prev => {
      const updated = { ...prev, [name]: value };
      if (name === 'type') {
        const cats = value === 'income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;
        if (!cats.includes(prev.category)) updated.category = cats[0];
      }
      return updated;
    });
    setError(''); // Clear any previous error on user input
  }

  /**
   * Validates the form then calls the parent's onSubmit callback.
   * Sets loading=true for the duration of the async request.
   *
   * @param {React.FormEvent} e
   */
  async function handleSubmit(e) {
    e.preventDefault();

    // Client-side validation
    if (!form.title.trim())                                  return setError('Title is required.');
    if (!form.amount || isNaN(form.amount) || Number(form.amount) <= 0)
                                                             return setError('Enter a valid amount.');

    setLoading(true);
    try {
      await onSubmit({
        ...form,
        amount: parseFloat(form.amount), // Ensure numeric type
      });
    } catch (err) {
      // Surface backend validation errors to the user
      setError(err?.response?.data?.message || 'Something went wrong.');
    } finally {
      setLoading(false);
    }
  }

  // ── Render ─────────────────────────────────────────────────
  return (
    /* Clicking the overlay backdrop closes the modal */
    <div
      id="expense-form-overlay"
      className={styles.overlay}
      onClick={e => e.target === e.currentTarget && onClose()}
    >
      <div className={`${styles.modal} animate-scale-in`}>

        {/* ── Modal Header ── */}
        <div className={styles.modalHeader}>
          <div>
            <h2 className={styles.modalTitle}>{isEdit ? 'Edit Transaction' : 'New Transaction'}</h2>
            <p className={styles.modalSub}>{isEdit ? 'Update the details below' : 'Add income or expense'}</p>
          </div>
          <button id="close-modal-btn" className="btn-icon" onClick={onClose} aria-label="Close modal">
            {/* ✕ Close icon */}
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </div>

        {/* ── Income / Expense Toggle ── */}
        <div className={styles.typeToggle}>
          <button
            id="type-expense-btn"
            type="button"
            className={`${styles.typeBtn} ${form.type === 'expense' ? styles.typeBtnActiveExpense : ''}`}
            onClick={() => handleChange({ target: { name: 'type', value: 'expense' } })}
          >
            {/* Down-arrow icon for expense */}
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <line x1="12" y1="5" x2="12" y2="19" /><polyline points="19 12 12 19 5 12" />
            </svg>
            Expense
          </button>
          <button
            id="type-income-btn"
            type="button"
            className={`${styles.typeBtn} ${form.type === 'income' ? styles.typeBtnActiveIncome : ''}`}
            onClick={() => handleChange({ target: { name: 'type', value: 'income' } })}
          >
            {/* Up-arrow icon for income */}
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <line x1="12" y1="19" x2="12" y2="5" /><polyline points="5 12 12 5 19 12" />
            </svg>
            Income
          </button>
        </div>

        {/* ── Form Fields ── */}
        <form id="expense-form" onSubmit={handleSubmit} className={styles.form}>

          {/* Title + Amount on the same row */}
          <div className={styles.row}>
            <div className="form-group" style={{ flex: 2 }}>
              <label className="form-label" htmlFor="title">Title</label>
              <input
                id="title" name="title" className="form-input"
                placeholder="e.g. Monthly rent"
                value={form.title} onChange={handleChange} autoFocus
              />
            </div>
            <div className="form-group" style={{ flex: 1 }}>
              <label className="form-label" htmlFor="amount">Amount (₹)</label>
              <input
                id="amount" name="amount" type="number" min="0.01" step="0.01"
                className="form-input" placeholder="0.00"
                value={form.amount} onChange={handleChange}
              />
            </div>
          </div>

          {/* Category + Date on the same row */}
          <div className={styles.row}>
            <div className="form-group" style={{ flex: 1 }}>
              <label className="form-label" htmlFor="category">Category</label>
              {/* Options update dynamically when type changes */}
              <select id="category" name="category" className="form-select" value={form.category} onChange={handleChange}>
                {categories.map(cat => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
            </div>
            <div className="form-group" style={{ flex: 1 }}>
              <label className="form-label" htmlFor="date">Date</label>
              <input
                id="date" name="date" type="date"
                className="form-input"
                value={form.date} onChange={handleChange}
              />
            </div>
          </div>

          {/* Optional note textarea — full width */}
          <div className="form-group">
            <label className="form-label" htmlFor="note">Note (optional)</label>
            <textarea
              id="note" name="note" className="form-textarea"
              placeholder="Any additional details…"
              value={form.note} onChange={handleChange} rows={2}
            />
          </div>

          {/* Validation / API error banner */}
          {error && (
            <div className={styles.errorMsg}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <circle cx="12" cy="12" r="10" /><line x1="12" y1="8" x2="12" y2="12" /><line x1="12" y1="16" x2="12.01" y2="16" />
              </svg>
              {error}
            </div>
          )}

          {/* Action buttons */}
          <div className={styles.actions}>
            <button id="cancel-form-btn" type="button" className="btn btn-ghost" onClick={onClose}>Cancel</button>
            <button id="submit-form-btn" type="submit" className="btn btn-primary" disabled={loading}>
              {loading
                ? <><div className={styles.btnSpinner} /> Saving...</>
                : isEdit ? 'Update Transaction' : 'Add Transaction'
              }
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
