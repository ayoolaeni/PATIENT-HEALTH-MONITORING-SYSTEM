const fs = require('fs');
const path = require('path');
const pool = require('../config/database');

async function runMigrations() {
  try {
    console.log('Starting database migrations...');
    
    const migrationFile = path.join(__dirname, '../migrations/001_create_tables.sql');
    const migrationSQL = fs.readFileSync(migrationFile, 'utf8');
    
    await pool.query(migrationSQL);
    
    console.log('✅ Database migrations completed successfully!');
    
    // Create default admin user
    const bcrypt = require('bcryptjs');
    const adminPassword = await bcrypt.hash('admin123', 12);
    
    const adminQuery = `
      INSERT INTO users (user_id, email, password_hash, full_name, contact_number, role)
      VALUES ($1, $2, $3, $4, $5, $6)
      ON CONFLICT (email) DO NOTHING
      RETURNING id;
    `;
    
    const adminResult = await pool.query(adminQuery, [
      'ADM001',
      'admin@femoroj.com',
      adminPassword,
      'System Administrator',
      '+1234567890',
      'admin'
    ]);
    
    if (adminResult.rows.length > 0) {
      console.log('✅ Default admin user created successfully!');
      console.log('   Email: admin@femoroj.com');
      console.log('   Password: admin123');
    } else {
      console.log('ℹ️  Default admin user already exists');
    }
    
    // Create default test user
    const userPassword = await bcrypt.hash('user123', 12);
    
    const userQuery = `
      INSERT INTO users (user_id, email, password_hash, full_name, contact_number, role)
      VALUES ($1, $2, $3, $4, $5, $6)
      ON CONFLICT (email) DO NOTHING
      RETURNING id;
    `;
    
    const userResult = await pool.query(userQuery, [
      'USR001',
      'user@femoroj.com',
      userPassword,
      'John Doe',
      '+1234567891',
      'user'
    ]);
    
    if (userResult.rows.length > 0) {
      console.log('✅ Default test user created successfully!');
      console.log('   Email: user@femoroj.com');
      console.log('   Password: user123');
      console.log('   Patient ID: USR001');
      
      // Add sample health data for the test user
      const userId = userResult.rows[0].id;
      
      // Sample blood pressure readings
      const bpReadings = [
        { systolic: 120, diastolic: 80, pulse: 72, date: '2024-01-15' },
        { systolic: 118, diastolic: 78, pulse: 68, date: '2024-01-10' },
        { systolic: 122, diastolic: 82, pulse: 75, date: '2024-01-05' }
      ];
      
      for (const reading of bpReadings) {
        await pool.query(`
          INSERT INTO blood_pressure_readings (user_id, patient_id, systolic, diastolic, pulse, monitoring_date, entered_by_admin)
          VALUES ($1, $2, $3, $4, $5, $6, $7)
          ON CONFLICT DO NOTHING
        `, [userId, 'USR001', reading.systolic, reading.diastolic, reading.pulse, reading.date, false]);
      }
      
      // Sample blood sugar readings
      const bsReadings = [
        { level: 95, date: '2024-01-15' },
        { level: 88, date: '2024-01-10' },
        { level: 92, date: '2024-01-05' }
      ];
      
      for (const reading of bsReadings) {
        await pool.query(`
          INSERT INTO blood_sugar_readings (user_id, patient_id, blood_sugar_level, monitoring_date, entered_by_admin)
          VALUES ($1, $2, $3, $4, $5)
          ON CONFLICT DO NOTHING
        `, [userId, 'USR001', reading.level, reading.date, false]);
      }
      
      // Sample temperature readings
      const tempReadings = [
        { temp: 98.6, date: '2024-01-15' },
        { temp: 97.8, date: '2024-01-10' },
        { temp: 98.2, date: '2024-01-05' }
      ];
      
      for (const reading of tempReadings) {
        await pool.query(`
          INSERT INTO body_temperature_readings (user_id, patient_id, temperature, monitoring_date, entered_by_admin)
          VALUES ($1, $2, $3, $4, $5)
          ON CONFLICT DO NOTHING
        `, [userId, 'USR001', reading.temp, reading.date, false]);
      }
      
      // Add sample family member
      const familyMemberQuery = `
        INSERT INTO family_members (user_id, patient_id, full_name, age, gender, weight)
        VALUES ($1, $2, $3, $4, $5, $6)
        ON CONFLICT (patient_id) DO NOTHING
        RETURNING id;
      `;
      
      const familyResult = await pool.query(familyMemberQuery, [
        userId, 'FAM001', 'Sarah Doe', 28, 'female', 65
      ]);
      
      if (familyResult.rows.length > 0) {
        console.log('✅ Sample family member created!');
      }
      
      console.log('✅ Sample health data created for demo user!');
    } else {
      console.log('ℹ️  Default test user already exists');
    }
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Migration failed:', error);
    process.exit(1);
  }
}

runMigrations();