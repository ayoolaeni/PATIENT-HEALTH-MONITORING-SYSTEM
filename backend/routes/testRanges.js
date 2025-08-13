const express = require('express');
const pool = require('../config/database');
const { authenticateToken, requireAdmin } = require('../middleware/auth');
const { validateRequest, schemas } = require('../middleware/validation');

const router = express.Router();

// Get all test ranges
router.get('/', authenticateToken, async (req, res) => {
  try {
    const query = 'SELECT * FROM test_ranges ORDER BY created_at DESC';
    const result = await pool.query(query);
    res.json(result.rows);
  } catch (error) {
    console.error('Get test ranges error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Create test range (admin only)
router.post('/', authenticateToken, requireAdmin, validateRequest(schemas.testRange), async (req, res) => {
  try {
    const { test_name, min_value, max_value, unit } = req.body;
    
    const query = `
      INSERT INTO test_ranges (test_name, min_value, max_value, unit)
      VALUES ($1, $2, $3, $4)
      RETURNING *
    `;
    
    const result = await pool.query(query, [test_name, min_value, max_value, unit]);
    
    res.status(201).json({
      message: 'Test range created successfully',
      testRange: result.rows[0]
    });
  } catch (error) {
    console.error('Create test range error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Update test range (admin only)
router.put('/:id', authenticateToken, requireAdmin, validateRequest(schemas.testRange), async (req, res) => {
  try {
    const { id } = req.params;
    const { test_name, min_value, max_value, unit } = req.body;
    
    const query = `
      UPDATE test_ranges
      SET test_name = $1, min_value = $2, max_value = $3, unit = $4, updated_at = CURRENT_TIMESTAMP
      WHERE id = $5
      RETURNING *
    `;
    
    const result = await pool.query(query, [test_name, min_value, max_value, unit, id]);
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Test range not found' });
    }
    
    res.json({
      message: 'Test range updated successfully',
      testRange: result.rows[0]
    });
  } catch (error) {
    console.error('Update test range error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Delete test range (admin only)
router.delete('/:id', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    
    const query = 'DELETE FROM test_ranges WHERE id = $1 RETURNING id';
    const result = await pool.query(query, [id]);
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Test range not found' });
    }
    
    res.json({ message: 'Test range deleted successfully' });
  } catch (error) {
    console.error('Delete test range error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

module.exports = router;