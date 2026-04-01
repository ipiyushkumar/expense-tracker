/**
 * @file ExpenseCard.jsx
 * @description Renders a single transaction row showing:
 * - Category emoji icon
 * - Title, category badge, date, and optional note
 * - Formatted amount (green for income, red for expense)
 * - Edit and Delete action buttons (revealed on hover)
 *
 * @param {Object}   props
 * @param {Object}   props.expense  - The Mongoose Expense document.
 * @param {Function} props.onEdit   - Called with the expense object when Edit is clicked.
 * @param {Function} props.onDelete - Called with the expense _id when Delete is clicked.
 */

import React from 'react';
import styles from './ExpenseCard.module.css';

// ─── Category → Emoji mapping ─────────────────────────────────────────────────
/** Maps each predefined category name to an emoji for visual distinction. */
const CATEGORY_ICONS = {
  // Income categories
  Salary: '💼', Freelance: '💻', Investment: '📈', Gift: '🎁', Bonus: '🏆',
  // Expense categories
  Food: '🍜', Transport: '🚗', Bills: '⚡', Shopping: '🛍️',
  Entertainment: '🎬', Health: '❤️‍🩹', Education: '📚', Other: '📋',
};

// ─── Formatting helpers ────────────────────────────────────────────────────────

/**
 * Formats a number as Indian Rupee currency string.
 * @param {number} amount
 * @returns {string} e.g. "₹1,500.00"
 */
function formatCurrency(amount) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 2,
  }).format(amount);
}

/**
 * Formats a date string into a localised short date: "1 Apr 2026".
 * @param {string} dateStr - ISO date string from MongoDB.
 * @returns {string}
 */
function formatDate(dateStr) {
  return new Date(dateStr).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

// ─── Component ────────────────────────────────────────────────────────────────

export default function ExpenseCard({ expense, onEdit, onDelete }) {
  const isIncome = expense.type === 'income';
  const icon     = CATEGORY_ICONS[expense.category] || '📋'; // Fallback emoji

  return (
    <div id={`expense-card-${expense._id}`} className={`${styles.card} animate-fade-in-up`}>

      {/* Left: coloured emoji icon square */}
      <div className={`${styles.iconCell} ${isIncome ? styles.iconIncome : styles.iconExpense}`}>
        <span className={styles.emoji}>{icon}</span>
      </div>

      {/* Centre: title, badge, date, optional note */}
      <div className={styles.info}>
        <p className={styles.title} title={expense.title}>{expense.title}</p>
        <div className={styles.meta}>
          {/* Income/expense type badge with category label */}
          <span className={`badge ${isIncome ? 'badge-income' : 'badge-expense'}`}>
            {isIncome ? '↑' : '↓'} {expense.category}
          </span>
          <span className={styles.date}>{formatDate(expense.date)}</span>
        </div>
        {/* Only render note preview if a note exists */}
        {expense.note && <p className={styles.note}>{expense.note}</p>}
      </div>

      {/* Right: amount + action buttons */}
      <div className={styles.right}>

        {/* Signed and coloured monetary amount */}
        <p className={`${styles.amount} ${isIncome ? 'text-income' : 'text-expense'}`}>
          {isIncome ? '+' : '−'}{formatCurrency(expense.amount)}
        </p>

        {/* Edit / Delete buttons — visible on card hover */}
        <div className={styles.actions}>
          <button
            id={`edit-btn-${expense._id}`}
            className="btn-icon edit"
            title="Edit transaction"
            onClick={() => onEdit(expense)}
          >
            {/* Pencil / edit icon */}
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
              <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
            </svg>
          </button>
          <button
            id={`delete-btn-${expense._id}`}
            className="btn-icon danger"
            title="Delete transaction"
            onClick={() => onDelete(expense._id)}
          >
            {/* Trash / delete icon */}
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="3 6 5 6 21 6" />
              <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
              <path d="M10 11v6M14 11v6" />
              <path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" />
            </svg>
          </button>
        </div>
      </div>
    </div>
  );
}
