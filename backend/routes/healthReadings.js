const express = require('express');
const pool = require('../config/database');
const { authenticateToken, requireAdmin } = require('../middleware/auth');
const { validateRequest, schemas } = require('../middleware/validation');
const { formatHealthReading } = require('../utils/helpers');

const router = express.Router();

// Blood Pressure Routes
router.get('/blood-pressure', authenticateToken, async (req, res) => {
  try {
    const { user_id, start_date, end_date } = req.query;
    
    let query = `
      SELECT bp.*, u.full_name as user_name, u.user_id as patient_id,
             fm.full_name as family_member_name
      FROM blood_pressure_readings bp
      JOIN users u ON bp.user_id = u.id
      LEFT JOIN family_members fm ON bp.family_member_id = fm.id
    `;
    
    const params = [];
    const conditions = [];
    
    if (req.user.role === 'user') {
      conditions.push('bp.user_id = $' + (params.length + 1));
      params.push(req.user.id);
    }
    
    if (user_id) {
      conditions.push('bp.user_id = $' + (params.length + 1));
      params.push(user_id);
    }
    
    if (start_date) {
      conditions.push('bp.monitoring_date >= $' + (params.length + 1));
      params.push(start_date);
    }
    
    if (end_date) {
      conditions.push('bp.monitoring_date <= $' + (params.length + 1));
      params.push(end_date);
    }
    
    if (conditions.length > 0) {
      query += ' WHERE ' + conditions.join(' AND ');
    }
    
    query += ' ORDER BY bp.monitoring_date DESC, bp.created_at DESC';
    
    const result = await pool.query(query, params);
    const readings = result.rows.map(formatHealthReading);
    
    res.json(readings);
  } catch (error) {
    console.error('Get blood pressure readings error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

router.post('/blood-pressure', authenticateToken, validateRequest(schemas.bloodPressure), async (req, res) => {
  try {
    const { patient_id, systolic, diastolic, pulse, monitoring_date, family_member_id, admin_notes } = req.body;
    
    let userId;
    let familyMemberId = family_member_id;
    
    if (req.user.role === 'admin') {
      // Admin is entering data for a patient
      const patientQuery = 'SELECT id FROM users WHERE user_id = $1';
      const patientResult = await pool.query(patientQuery, [patient_id]);
      
      if (patientResult.rows.length > 0) {
        userId = patientResult.rows[0].id;
      } else {
        // Check if it's a family member
        const familyQuery = 'SELECT id, user_id FROM family_members WHERE patient_id = $1';
        const familyResult = await pool.query(familyQuery, [patient_id]);
        
        if (familyResult.rows.length > 0) {
          userId = familyResult.rows[0].user_id;
          familyMemberId = familyResult.rows[0].id;
        } else {
          return res.status(404).json({ error: 'Patient not found' });
        }
      }
    } else {
      // User is entering their own data or family member data
      userId = req.user.id;
    }
    
    const query = `
      INSERT INTO blood_pressure_readings 
      (user_id, patient_id, family_member_id, systolic, diastolic, pulse, monitoring_date, entered_by_admin, admin_notes)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
      RETURNING *
    `;
    
    const result = await pool.query(query, [
      userId, patient_id, familyMemberId, systolic, diastolic, pulse, 
      monitoring_date, req.user.role === 'admin', admin_notes
    ]);
    
    res.status(201).json({
      message: 'Blood pressure reading added successfully',
      reading: formatHealthReading(result.rows[0])
    });
  } catch (error) {
    console.error('Create blood pressure reading error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Blood Sugar Routes
router.get('/blood-sugar', authenticateToken, async (req, res) => {
  try {
    const { user_id, start_date, end_date } = req.query;
    
    let query = `
      SELECT bs.*, u.full_name as user_name, u.user_id as patient_id,
             fm.full_name as family_member_name
      FROM blood_sugar_readings bs
      JOIN users u ON bs.user_id = u.id
      LEFT JOIN family_members fm ON bs.family_member_id = fm.id
    `;
    
    const params = [];
    const conditions = [];
    
    if (req.user.role === 'user') {
      conditions.push('bs.user_id = $' + (params.length + 1));
      params.push(req.user.id);
    }
    
    if (user_id) {
      conditions.push('bs.user_id = $' + (params.length + 1));
      params.push(user_id);
    }
    
    if (start_date) {
      conditions.push('bs.monitoring_date >= $' + (params.length + 1));
      params.push(start_date);
    }
    
    if (end_date) {
      conditions.push('bs.monitoring_date <= $' + (params.length + 1));
      params.push(end_date);
    }
    
    if (conditions.length > 0) {
      query += ' WHERE ' + conditions.join(' AND ');
    }
    
    query += ' ORDER BY bs.monitoring_date DESC, bs.created_at DESC';
    
    const result = await pool.query(query, params);
    const readings = result.rows.map(formatHealthReading);
    
    res.json(readings);
  } catch (error) {
    console.error('Get blood sugar readings error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

router.post('/blood-sugar', authenticateToken, validateRequest(schemas.bloodSugar), async (req, res) => {
  try {
    const { patient_id, blood_sugar_level, monitoring_date, family_member_id, admin_notes } = req.body;
    
    let userId;
    let familyMemberId = family_member_id;
    
    if (req.user.role === 'admin') {
      const patientQuery = 'SELECT id FROM users WHERE user_id = $1';
      const patientResult = await pool.query(patientQuery, [patient_id]);
      
      if (patientResult.rows.length > 0) {
        userId = patientResult.rows[0].id;
      } else {
        const familyQuery = 'SELECT id, user_id FROM family_members WHERE patient_id = $1';
        const familyResult = await pool.query(familyQuery, [patient_id]);
        
        if (familyResult.rows.length > 0) {
          userId = familyResult.rows[0].user_id;
          familyMemberId = familyResult.rows[0].id;
        } else {
          return res.status(404).json({ error: 'Patient not found' });
        }
      }
    } else {
      userId = req.user.id;
    }
    
    const query = `
      INSERT INTO blood_sugar_readings 
      (user_id, patient_id, family_member_id, blood_sugar_level, monitoring_date, entered_by_admin, admin_notes)
      VALUES ($1, $2, $3, $4, $5, $6, $7)
      RETURNING *
    `;
    
    const result = await pool.query(query, [
      userId, patient_id, familyMemberId, blood_sugar_level, 
      monitoring_date, req.user.role === 'admin', admin_notes
    ]);
    
    res.status(201).json({
      message: 'Blood sugar reading added successfully',
      reading: formatHealthReading(result.rows[0])
    });
  } catch (error) {
    console.error('Create blood sugar reading error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Temperature Routes
router.get('/temperature', authenticateToken, async (req, res) => {
  try {
    const { user_id, start_date, end_date } = req.query;
    
    let query = `
      SELECT bt.*, u.full_name as user_name, u.user_id as patient_id,
             fm.full_name as family_member_name
      FROM body_temperature_readings bt
      JOIN users u ON bt.user_id = u.id
      LEFT JOIN family_members fm ON bt.family_member_id = fm.id
    `;
    
    const params = [];
    const conditions = [];
    
    if (req.user.role === 'user') {
      conditions.push('bt.user_id = $' + (params.length + 1));
      params.push(req.user.id);
    }
    
    if (user_id) {
      conditions.push('bt.user_id = $' + (params.length + 1));
      params.push(user_id);
    }
    
    if (start_date) {
      conditions.push('bt.monitoring_date >= $' + (params.length + 1));
      params.push(start_date);
    }
    
    if (end_date) {
      conditions.push('bt.monitoring_date <= $' + (params.length + 1));
      params.push(end_date);
    }
    
    if (conditions.length > 0) {
      query += ' WHERE ' + conditions.join(' AND ');
    }
    
    query += ' ORDER BY bt.monitoring_date DESC, bt.created_at DESC';
    
    const result = await pool.query(query, params);
    const readings = result.rows.map(formatHealthReading);
    
    res.json(readings);
  } catch (error) {
    console.error('Get temperature readings error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

router.post('/temperature', authenticateToken, validateRequest(schemas.temperature), async (req, res) => {
  try {
    const { patient_id, temperature, monitoring_date, family_member_id, admin_notes } = req.body;
    
    let userId;
    let familyMemberId = family_member_id;
    
    if (req.user.role === 'admin') {
      const patientQuery = 'SELECT id FROM users WHERE user_id = $1';
      const patientResult = await pool.query(patientQuery, [patient_id]);
      
      if (patientResult.rows.length > 0) {
        userId = patientResult.rows[0].id;
      } else {
        const familyQuery = 'SELECT id, user_id FROM family_members WHERE patient_id = $1';
        const familyResult = await pool.query(familyQuery, [patient_id]);
        
        if (familyResult.rows.length > 0) {
          userId = familyResult.rows[0].user_id;
          familyMemberId = familyResult.rows[0].id;
        } else {
          return res.status(404).json({ error: 'Patient not found' });
        }
      }
    } else {
      userId = req.user.id;
    }
    
    const query = `
      INSERT INTO body_temperature_readings 
      (user_id, patient_id, family_member_id, temperature, monitoring_date, entered_by_admin, admin_notes)
      VALUES ($1, $2, $3, $4, $5, $6, $7)
      RETURNING *
    `;
    
    const result = await pool.query(query, [
      userId, patient_id, familyMemberId, temperature, 
      monitoring_date, req.user.role === 'admin', admin_notes
    ]);
    
    res.status(201).json({
      message: 'Temperature reading added successfully',
      reading: formatHealthReading(result.rows[0])
    });
  } catch (error) {
    console.error('Create temperature reading error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

module.exports = router;