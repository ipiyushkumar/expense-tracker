/**
 * @file ExpenseList.jsx
 * @description Transaction list panel with client-side search, filter, and sort.
 *
 * All filtering is performed on the already-fetched `expenses` array
 * using useMemo — no extra API calls are made on filter/sort changes.
 *
 * @param {Object}   props
 * @param {Array}    props.expenses  - Full array of Expense documents from the API.
 * @param {boolean}  props.loading   - Shows a spinner while the initial fetch is in progress.
 * @param {Function} props.onEdit    - Callback receiving the expense object when Edit clicked.
 * @param {Function} props.onDelete  - Callback receiving the expense _id when Delete clicked.
 */

import React, { useState, useMemo } from 'react';
import ExpenseCard from './ExpenseCard';
import styles from './ExpenseList.module.css';

// ─── Filter / Sort Options ────────────────────────────────────────────────────

/** Filter pill definitions */
const TYPE_FILTERS = [
  { value: 'all',     label: 'All' },
  { value: 'income',  label: 'Income' },
  { value: 'expense', label: 'Expenses' },
];

/** Sort dropdown definitions */
const SORT_OPTIONS = [
  { value: 'date-desc',   label: 'Newest first' },
  { value: 'date-asc',    label: 'Oldest first' },
  { value: 'amount-desc', label: 'Highest amount' },
  { value: 'amount-asc',  label: 'Lowest amount' },
];

// ─── Component ────────────────────────────────────────────────────────────────

export default function ExpenseList({ expenses, loading, onEdit, onDelete }) {
  // ── Local filter / sort state ──────────────────────────────
  const [typeFilter, setTypeFilter] = useState('all');   // Active type pill
  const [search, setSearch]         = useState('');      // Search query string
  const [sort, setSort]             = useState('date-desc'); // Active sort key

  /**
   * Derived list — computed whenever expenses, typeFilter, search or sort changes.
   * Runs entirely in memory; no API calls triggered.
   */
  const filtered = useMemo(() => {
    let list = [...expenses];

    // 1. Filter by type pill
    if (typeFilter !== 'all') list = list.filter(e => e.type === typeFilter);

    // 2. Case-insensitive substring search on title, category, and note
    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter(e =>
        e.title.toLowerCase().includes(q) ||
        e.category.toLowerCase().includes(q) ||
        (e.note && e.note.toLowerCase().includes(q))
      );
    }

    // 3. Sort the final list
    list.sort((a, b) => {
      switch (sort) {
        case 'date-asc':    return new Date(a.date) - new Date(b.date);
        case 'date-desc':   return new Date(b.date) - new Date(a.date);
        case 'amount-asc':  return a.amount - b.amount;
        case 'amount-desc': return b.amount - a.amount;
        default:            return 0;
      }
    });

    return list;
  }, [expenses, typeFilter, search, sort]);

  // ── Render ─────────────────────────────────────────────────
  return (
    <div className={`${styles.container} glass-card`}>

      {/* ── Toolbar: title, count, search, sort ── */}
      <div className={styles.toolbar}>
        <div className={styles.toolbarLeft}>
          <h2 className={styles.sectionTitle}>Transactions</h2>
          {/* Live count badge updates as filters change */}
          <span className={styles.count}>{filtered.length}</span>
        </div>
        <div className={styles.toolbarRight}>
          {/* Search field with inline SVG magnifier */}
          <div className={styles.searchWrap}>
            <svg className={styles.searchIcon} width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" />
            </svg>
            <input
              id="search-input"
              className={`form-input ${styles.searchInput}`}
              placeholder="Search transactions…"
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
          </div>
          {/* Sort dropdown */}
          <select
            id="sort-select"
            className={`form-select ${styles.sortSelect}`}
            value={sort}
            onChange={e => setSort(e.target.value)}
          >
            {SORT_OPTIONS.map(o => (
              <option key={o.value} value={o.value}>{o.label}</option>
            ))}
          </select>
        </div>
      </div>

      {/* ── Type filter pills ── */}
      <div className={styles.pills}>
        {TYPE_FILTERS.map(f => (
          <button
            key={f.value}
            id={`filter-${f.value}`}
            className={`${styles.pill} ${typeFilter === f.value ? styles.pillActive : ''}`}
            onClick={() => setTypeFilter(f.value)}
          >
            {f.label}
          </button>
        ))}
      </div>

      <div className={styles.divider} />

      {/* ── Transaction list ── */}
      <div className={styles.list}>
        {loading ? (
          /* Loading spinner while initial API call is in progress */
          <div className="loading-center"><div className="spinner" /></div>
        ) : filtered.length === 0 ? (
          /* Empty state — message varies based on whether filters are active */
          <div className="empty-state">
            <div className="empty-icon">🧾</div>
            <p>
              {search || typeFilter !== 'all'
                ? 'No transactions match your filters.'
                : 'No transactions yet. Add one to get started!'}
            </p>
          </div>
        ) : (
          /* Render an ExpenseCard for each filtered transaction */
          filtered.map((expense, i) => (
            <ExpenseCard
              key={expense._id}
              expense={expense}
              onEdit={onEdit}
              onDelete={onDelete}
              style={{ animationDelay: `${i * 40}ms` }}
            />
          ))
        )}
      </div>
    </div>
  );
}
