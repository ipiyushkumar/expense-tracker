/**
 * @file Dashboard.jsx
 * @description Summary card grid showing current Balance, Total Income,
 * and Total Expenses. Displays a shimmer skeleton while data is loading.
 *
 * @param {Object}  props
 * @param {Object}  props.summary  - Aggregated totals from backend: { income, expense, balance }
 * @param {boolean} props.loading  - When true, renders skeleton placeholders instead of values.
 */

import React from 'react';
import styles from './Dashboard.module.css';

// ─── Helpers ──────────────────────────────────────────────────────────────────

/**
 * Formats a number as Indian Rupee currency string.
 * Example: 12500 → "₹12,500.00"
 *
 * @param {number} amount
 * @returns {string}
 */
function formatCurrency(amount) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 2,
  }).format(amount);
}

// ─── SummaryCard ──────────────────────────────────────────────────────────────

/**
 * Individual stat card — shows a label, icon, formatted monetary value,
 * and a coloured bottom accent bar.
 *
 * @param {Object}  props
 * @param {string}  props.label   - Card heading ("Total Balance" etc.)
 * @param {number}  props.value   - Absolute monetary value to display.
 * @param {string}  props.type    - 'income' | 'expense' | 'balance' — controls colours.
 * @param {ReactNode} props.icon  - SVG icon element.
 * @param {number}  [props.delay] - Animation delay in ms for staggered entrance.
 */
function SummaryCard({ label, value, type, icon, delay = 0 }) {
  const isPositive        = type === 'income';
  const isBalance         = type === 'balance';
  const isNegativeBalance = isBalance && value < 0;

  return (
    <div
      className={`${styles.card} glass-card animate-fade-in-up`}
      style={{ animationDelay: `${delay}ms` }}
      data-type={type} /* Used for automated testing selectors */
    >
      {/* Top row: label + icon */}
      <div className={styles.cardTop}>
        <span className={styles.cardLabel}>{label}</span>
        <div className={`${styles.iconWrap} ${styles[`icon_${type}`]}`}>
          {icon}
        </div>
      </div>

      {/* Formatted value — colour depends on type and sign */}
      <div className={`${styles.cardValue} ${
        isPositive          ? 'text-income'  :
        type === 'expense'  ? 'text-expense' :
        isNegativeBalance   ? 'text-expense' : 'text-gradient'
      }`}>
        {isPositive       && '+'}
        {type === 'expense' && '−'}
        {formatCurrency(Math.abs(value))}
      </div>

      {/* Coloured bottom stripe accent per type */}
      <div className={`${styles.cardBar} ${styles[`bar_${type}`]}`} />
    </div>
  );
}

// ─── Dashboard ────────────────────────────────────────────────────────────────

export default function Dashboard({ summary, loading }) {
  // Render shimmer skeleton cards while fetching
  if (loading) {
    return (
      <div className={styles.grid}>
        {[0, 1, 2].map(i => (
          <div key={i} className={`${styles.card} ${styles.skeleton} glass-card`} />
        ))}
      </div>
    );
  }

  // Destructure with safe defaults in case backend returns partial data
  const { income = 0, expense = 0, balance = 0 } = summary || {};

  return (
    <div className={styles.grid}>
      {/* Balance card — staggered entrance delay 0ms */}
      <SummaryCard
        label="Total Balance"
        value={balance}
        type="balance"
        delay={0}
        icon={
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <rect x="2" y="5" width="20" height="14" rx="2" /><line x1="2" y1="10" x2="22" y2="10" />
          </svg>
        }
      />
      {/* Income card — staggered entrance delay 80ms */}
      <SummaryCard
        label="Total Income"
        value={income}
        type="income"
        delay={80}
        icon={
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <line x1="12" y1="19" x2="12" y2="5" /><polyline points="5 12 12 5 19 12" />
          </svg>
        }
      />
      {/* Expense card — staggered entrance delay 160ms */}
      <SummaryCard
        label="Total Expenses"
        value={expense}
        type="expense"
        delay={160}
        icon={
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <line x1="12" y1="5" x2="12" y2="19" /><polyline points="19 12 12 19 5 12" />
          </svg>
        }
      />
    </div>
  );
}
