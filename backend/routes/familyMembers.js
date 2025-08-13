const express = require('express');
const pool = require('../config/database');
const { authenticateToken } = require('../middleware/auth');
const { validateRequest, schemas } = require('../middleware/validation');
const { generateFamilyMemberId } = require('../utils/helpers');

const router = express.Router();

// Get user's family members
router.get('/', authenticateToken, async (req, res) => {
  try {
    const query = `
      SELECT id, patient_id, full_name, age, gender, weight, created_at
      FROM family_members
      WHERE user_id = $1
      ORDER BY created_at DESC
    `;
    
    const result = await pool.query(query, [req.user.id]);
    res.json(result.rows);
  } catch (error) {
    console.error('Get family members error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Create family member
router.post('/', authenticateToken, validateRequest(schemas.familyMember), async (req, res) => {
  try {
    const { full_name, age, gender, weight } = req.body;
    
    // Generate unique patient ID for family member
    const patientId = await generateFamilyMemberId(pool);
    
    const query = `
      INSERT INTO family_members (user_id, patient_id, full_name, age, gender, weight)
      VALUES ($1, $2, $3, $4, $5, $6)
      RETURNING id, patient_id, full_name, age, gender, weight, created_at
    `;
    
    const result = await pool.query(query, [
      req.user.id, patientId, full_name, age, gender, weight
    ]);
    
    res.status(201).json({
      message: 'Family member added successfully',
      familyMember: result.rows[0]
    });
  } catch (error) {
    console.error('Create family member error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Update family member
router.put('/:id', authenticateToken, validateRequest(schemas.familyMember), async (req, res) => {
  try {
    const { id } = req.params;
    const { full_name, age, gender, weight } = req.body;
    
    const query = `
      UPDATE family_members
      SET full_name = $1, age = $2, gender = $3, weight = $4, updated_at = CURRENT_TIMESTAMP
      WHERE id = $5 AND user_id = $6
      RETURNING id, patient_id, full_name, age, gender, weight, updated_at
    `;
    
    const result = await pool.query(query, [
      full_name, age, gender, weight, id, req.user.id
    ]);
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Family member not found' });
    }
    
    res.json({
      message: 'Family member updated successfully',
      familyMember: result.rows[0]
    });
  } catch (error) {
    console.error('Update family member error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Delete family member
router.delete('/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    
    const query = 'DELETE FROM family_members WHERE id = $1 AND user_id = $2 RETURNING id';
    const result = await pool.query(query, [id, req.user.id]);
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Family member not found' });
    }
    
    res.json({ message: 'Family member deleted successfully' });
  } catch (error) {
    console.error('Delete family member error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

module.exports = router;