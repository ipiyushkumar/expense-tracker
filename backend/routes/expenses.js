/**
 * @file expenses.js  (backend/routes/)
 * @description Express router for all /api/expenses endpoints.
 *
 * Routes:
 *   GET    /api/expenses           — List all transactions (with optional query filters)
 *   GET    /api/expenses/summary   — Aggregated income / expense / balance totals
 *   POST   /api/expenses           — Create a new transaction
 *   PUT    /api/expenses/:id       — Update an existing transaction by MongoDB _id
 *   DELETE /api/expenses/:id       — Delete a transaction by MongoDB _id
 */

const router  = require('express').Router();
const Expense = require('../models/Expense');

// ─── GET /api/expenses ─────────────────────────────────────────────────────────

/**
 * Retrieves all transactions, sorted by date descending (newest first).
 * Supports optional query-string filters:
 *   ?type=income|expense
 *   ?category=Food
 *   ?startDate=2026-01-01&endDate=2026-03-31
 *
 * @route   GET /api/expenses
 * @access  Public
 */
router.get('/', async (req, res) => {
  try {
    const { type, category, startDate, endDate } = req.query;
    const filter = {};

    // Apply type filter only for valid enum values
    if (type && ['income', 'expense'].includes(type)) {
      filter.type = type;
    }

    // Exact match on category string
    if (category) {
      filter.category = category;
    }

    // Date range filter using MongoDB comparison operators
    if (startDate || endDate) {
      filter.date = {};
      if (startDate) filter.date.$gte = new Date(startDate);
      if (endDate)   filter.date.$lte = new Date(endDate);
    }

    const expenses = await Expense.find(filter).sort({ date: -1 });
    res.json(expenses);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ─── GET /api/expenses/summary ─────────────────────────────────────────────────

/**
 * Aggregates all transactions and returns total income, total expenses,
 * and the resulting balance (income − expense).
 *
 * Uses MongoDB's $group aggregation stage for efficiency — avoids
 * fetching all documents to the application layer.
 *
 * @route   GET /api/expenses/summary
 * @access  Public
 * @returns {{ income: number, expense: number, balance: number }}
 */
router.get('/summary', async (req, res) => {
  try {
    const result = await Expense.aggregate([
      {
        // Group by type and sum the amounts
        $group: {
          _id: '$type',
          total: { $sum: '$amount' },
          count: { $sum: 1 },
        },
      },
    ]);

    // Build a flat summary object from the aggregation result array
    const summary = { income: 0, expense: 0, balance: 0 };
    result.forEach(({ _id, total }) => {
      summary[_id] = total;
    });
    summary.balance = summary.income - summary.expense;

    res.json(summary);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ─── POST /api/expenses ────────────────────────────────────────────────────────

/**
 * Creates a new income or expense transaction.
 * Mongoose schema validation runs automatically on save().
 *
 * @route   POST /api/expenses
 * @access  Public
 * @body    { title, amount, type, category, date?, note? }
 * @returns {Object} The newly created document (HTTP 201).
 */
router.post('/', async (req, res) => {
  try {
    const expense = new Expense(req.body);
    const saved   = await expense.save();
    res.status(201).json(saved);
  } catch (err) {
    // 400 Bad Request for validation failures
    res.status(400).json({ message: err.message });
  }
});

// ─── PUT /api/expenses/:id ─────────────────────────────────────────────────────

/**
 * Partially or fully updates an existing transaction.
 * Uses $set so only provided fields are overwritten.
 * runValidators ensures Mongoose schema rules apply to updates too.
 *
 * @route   PUT /api/expenses/:id
 * @access  Public
 * @param   {string} id - MongoDB ObjectId of the document.
 * @body    Partial or full transaction fields.
 * @returns {Object} The updated document.
 */
router.put('/:id', async (req, res) => {
  try {
    const updated = await Expense.findByIdAndUpdate(
      req.params.id,
      { $set: req.body },          // Only update supplied fields
      { new: true, runValidators: true }  // Return new doc + enforce validation
    );
    if (!updated) return res.status(404).json({ message: 'Transaction not found' });
    res.json(updated);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// ─── DELETE /api/expenses/:id ──────────────────────────────────────────────────

/**
 * Permanently removes a transaction document from MongoDB.
 *
 * @route   DELETE /api/expenses/:id
 * @access  Public
 * @param   {string} id - MongoDB ObjectId of the document.
 * @returns {{ message: string }} Confirmation on success.
 */
router.delete('/:id', async (req, res) => {
  try {
    const deleted = await Expense.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ message: 'Transaction not found' });
    res.json({ message: 'Transaction deleted successfully' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
