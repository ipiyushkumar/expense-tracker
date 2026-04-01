/**
 * @file Header.jsx
 * @description Sticky top navigation bar for SpendWise.
 *
 * Renders the brand logo, app name, subtitle, and an "Add Transaction"
 * primary button that opens the ExpenseForm modal.
 *
 * @param {Object}   props
 * @param {Function} props.onAddClick - Callback fired when "Add Transaction" is clicked.
 */

import React from 'react';
import styles from './Header.module.css';

export default function Header({ onAddClick }) {
  return (
    <header className={styles.header}>
      <div className={styles.inner}>

        {/* ── Left: Brand logo + wordmark ── */}
        <div className={styles.brand}>
          {/* Gradient square icon */}
          <div className={styles.logo}>
            {/* Info / wallet concept SVG */}
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="12" r="10" />
              <line x1="12" y1="8" x2="12" y2="12" />
              <line x1="12" y1="16" x2="12.01" y2="16" />
            </svg>
          </div>
          <div>
            <h1 className={styles.title}>SpendWise</h1>
            <p className={styles.subtitle}>Personal Finance Tracker</p>
          </div>
        </div>

        {/* ── Right: Primary CTA ── */}
        <button
          id="add-transaction-btn"
          className="btn btn-primary"
          onClick={onAddClick}
          aria-label="Add a new transaction"
        >
          {/* Plus icon */}
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
            <line x1="12" y1="5" x2="12" y2="19" />
            <line x1="5" y1="12" x2="19" y2="12" />
          </svg>
          Add Transaction
        </button>
      </div>
    </header>
  );
}
