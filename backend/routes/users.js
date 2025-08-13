const express = require('express');
const pool = require('../config/database');
const { authenticateToken, requireAdmin } = require('../middleware/auth');

const router = express.Router();

// Get all users (admin only)
router.get('/', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const query = `
      SELECT id, user_id, email, full_name, contact_number, role, created_at
      FROM users
      ORDER BY created_at DESC
    `;
    
    const result = await pool.query(query);
    res.json(result.rows);
  } catch (error) {
    console.error('Get users error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get user statistics (admin only)
router.get('/stats', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const queries = [
      "SELECT COUNT(*) as total_users FROM users WHERE role = 'user'",
      "SELECT COUNT(*) as total_staff FROM users WHERE role = 'admin'",
      "SELECT COUNT(*) as total_bp_readings FROM blood_pressure_readings",
      "SELECT COUNT(*) as total_bs_readings FROM blood_sugar_readings",
      "SELECT COUNT(*) as total_temp_readings FROM body_temperature_readings"
    ];
    
    const results = await Promise.all(
      queries.map(query => pool.query(query))
    );
    
    res.json({
      totalUsers: parseInt(results[0].rows[0].total_users),
      totalStaff: parseInt(results[1].rows[0].total_staff),
      totalBPReadings: parseInt(results[2].rows[0].total_bp_readings),
      totalBSReadings: parseInt(results[3].rows[0].total_bs_readings),
      totalTempReadings: parseInt(results[4].rows[0].total_temp_readings)
    });
  } catch (error) {
    console.error('Get stats error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Find patient by ID (admin only)
router.get('/patients/:patientId', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const { patientId } = req.params;
    
    console.log('Looking for patient ID:', patientId);
    
    // First check in users table
    let query = 'SELECT id, user_id, full_name, email, contact_number, role FROM users WHERE user_id = $1';
    let result = await pool.query(query, [patientId]);
    
    console.log('User query result:', result.rows);
    
    if (result.rows.length > 0) {
      const user = result.rows[0];
      return res.json({
        id: user.id,
        user_id: user.user_id,
        full_name: user.full_name,
        email: user.email,
        contact_number: user.contact_number,
        type: 'user'
      });
    }
    
    // Then check in family_members table
    query = `
      SELECT fm.id, fm.patient_id, fm.full_name, u.email, u.contact_number, fm.user_id as parent_user_id
      FROM family_members fm
      JOIN users u ON fm.user_id = u.id
      WHERE fm.patient_id = $1
    `;
    result = await pool.query(query, [patientId]);
    
    console.log('Family member query result:', result.rows);
    
    if (result.rows.length > 0) {
      const familyMember = result.rows[0];
      return res.json({
        id: familyMember.id,
        user_id: familyMember.patient_id,
        full_name: familyMember.full_name,
        email: familyMember.email,
        contact_number: familyMember.contact_number,
        parent_user_id: familyMember.parent_user_id,
        type: 'family_member'
      });
    }
    
    console.log('No patient found with ID:', patientId);
    res.status(404).json({ error: 'Patient not found' });
  } catch (error) {
    console.error('Find patient error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

module.exports = router;