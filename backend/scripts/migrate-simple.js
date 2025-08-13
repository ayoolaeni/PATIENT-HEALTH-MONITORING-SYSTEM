const pool = require('../config/database');
const bcrypt = require('bcryptjs');

async function runMigrations() {
  try {
    console.log('🚀 Starting database setup...');

    // Create users table
    await pool.query(`
      CREATE TABLE IF NOT EXISTS users (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        user_id VARCHAR(20) UNIQUE NOT NULL,
        email VARCHAR(255) UNIQUE NOT NULL,
        password_hash VARCHAR(255) NOT NULL,
        full_name VARCHAR(255) NOT NULL,
        contact_number VARCHAR(20),
        role VARCHAR(10) CHECK (role IN ('admin', 'user')) DEFAULT 'user',
        created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
      )
    `);
    console.log('✅ Users table created');

    // Create family members table
    await pool.query(`
      CREATE TABLE IF NOT EXISTS family_members (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        user_id UUID REFERENCES users(id) ON DELETE CASCADE,
        patient_id VARCHAR(20) UNIQUE NOT NULL,
        full_name VARCHAR(255) NOT NULL,
        age INTEGER NOT NULL CHECK (age > 0 AND age < 150),
        gender VARCHAR(10) CHECK (gender IN ('male', 'female', 'other')),
        weight DECIMAL(5,2) CHECK (weight > 0),
        created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
      )
    `);
    console.log('✅ Family members table created');

    // Create test ranges table
    await pool.query(`
      CREATE TABLE IF NOT EXISTS test_ranges (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        test_name VARCHAR(100) NOT NULL,
        min_value DECIMAL(10,2) NOT NULL,
        max_value DECIMAL(10,2) NOT NULL,
        unit VARCHAR(20) NOT NULL,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
      )
    `);
    console.log('✅ Test ranges table created');

    // Create blood pressure readings table
    await pool.query(`
      CREATE TABLE IF NOT EXISTS blood_pressure_readings (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        user_id UUID REFERENCES users(id) ON DELETE CASCADE,
        patient_id VARCHAR(20) NOT NULL,
        family_member_id UUID REFERENCES family_members(id) ON DELETE SET NULL,
        systolic INTEGER NOT NULL CHECK (systolic > 0 AND systolic < 300),
        diastolic INTEGER NOT NULL CHECK (diastolic > 0 AND diastolic < 200),
        pulse INTEGER NOT NULL CHECK (pulse > 0 AND pulse < 250),
        monitoring_date DATE NOT NULL,
        entered_by_admin BOOLEAN DEFAULT FALSE,
        admin_notes TEXT,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
      )
    `);
    console.log('✅ Blood pressure readings table created');

    // Create blood sugar readings table
    await pool.query(`
      CREATE TABLE IF NOT EXISTS blood_sugar_readings (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        user_id UUID REFERENCES users(id) ON DELETE CASCADE,
        patient_id VARCHAR(20) NOT NULL,
        family_member_id UUID REFERENCES family_members(id) ON DELETE SET NULL,
        blood_sugar_level DECIMAL(6,2) NOT NULL CHECK (blood_sugar_level > 0 AND blood_sugar_level < 1000),
        monitoring_date DATE NOT NULL,
        entered_by_admin BOOLEAN DEFAULT FALSE,
        admin_notes TEXT,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
      )
    `);
    console.log('✅ Blood sugar readings table created');

    // Create body temperature readings table
    await pool.query(`
      CREATE TABLE IF NOT EXISTS body_temperature_readings (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        user_id UUID REFERENCES users(id) ON DELETE CASCADE,
        patient_id VARCHAR(20) NOT NULL,
        family_member_id UUID REFERENCES family_members(id) ON DELETE SET NULL,
        temperature DECIMAL(4,1) NOT NULL CHECK (temperature > 90 AND temperature < 115),
        monitoring_date DATE NOT NULL,
        entered_by_admin BOOLEAN DEFAULT FALSE,
        admin_notes TEXT,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
      )
    `);
    console.log('✅ Body temperature readings table created');

    // Create indexes
    await pool.query('CREATE INDEX IF NOT EXISTS idx_users_user_id ON users(user_id)');
    await pool.query('CREATE INDEX IF NOT EXISTS idx_users_email ON users(email)');
    await pool.query('CREATE INDEX IF NOT EXISTS idx_family_members_patient_id ON family_members(patient_id)');
    await pool.query('CREATE INDEX IF NOT EXISTS idx_bp_readings_patient_id ON blood_pressure_readings(patient_id)');
    await pool.query('CREATE INDEX IF NOT EXISTS idx_bs_readings_patient_id ON blood_sugar_readings(patient_id)');
    await pool.query('CREATE INDEX IF NOT EXISTS idx_temp_readings_patient_id ON body_temperature_readings(patient_id)');
    console.log('✅ Indexes created');

    // Insert default test ranges
    await pool.query(`
      INSERT INTO test_ranges (test_name, min_value, max_value, unit) VALUES
      ('Blood Pressure (Systolic)', 90, 120, 'mmHg'),
      ('Blood Pressure (Diastolic)', 60, 80, 'mmHg'),
      ('Blood Sugar (Fasting)', 70, 100, 'mg/dL'),
      ('Blood Sugar (Random)', 70, 140, 'mg/dL'),
      ('Body Temperature', 97.0, 99.5, '°F')
      ON CONFLICT DO NOTHING
    `);
    console.log('✅ Default test ranges inserted');

    // Create default admin user
    const adminPassword = await bcrypt.hash('admin123', 12);
    const adminResult = await pool.query(`
      INSERT INTO users (user_id, email, password_hash, full_name, contact_number, role)
      VALUES ($1, $2, $3, $4, $5, $6)
      ON CONFLICT (email) DO NOTHING
      RETURNING id
    `, ['ADM001', 'admin@femoroj.com', adminPassword, 'System Administrator', '+1234567890', 'admin']);

    if (adminResult.rows.length > 0) {
      console.log('✅ Default admin user created!');
      console.log('   Email: admin@femoroj.com');
      console.log('   Password: admin123');
      console.log('   Patient ID: ADM001');
    } else {
      console.log('ℹ️  Default admin user already exists');
    }

    // Create default test user
    const userPassword = await bcrypt.hash('user123', 12);
    const userResult = await pool.query(`
      INSERT INTO users (user_id, email, password_hash, full_name, contact_number, role)
      VALUES ($1, $2, $3, $4, $5, $6)
      ON CONFLICT (email) DO NOTHING
      RETURNING id
    `, ['USR001', 'user@femoroj.com', userPassword, 'John Doe', '+1234567891', 'user']);

    if (userResult.rows.length > 0) {
      const userId = userResult.rows[0].id;
      console.log('✅ Default test user created!');
      console.log('   Email: user@femoroj.com');
      console.log('   Password: user123');
      console.log('   Patient ID: USR001');

      // Add sample health data
      await pool.query(`
        INSERT INTO blood_pressure_readings (user_id, patient_id, systolic, diastolic, pulse, monitoring_date, entered_by_admin)
        VALUES 
        ($1, 'USR001', 120, 80, 72, '2024-01-15', false),
        ($1, 'USR001', 118, 78, 68, '2024-01-10', false),
        ($1, 'USR001', 122, 82, 75, '2024-01-05', false)
      `, [userId]);

      await pool.query(`
        INSERT INTO blood_sugar_readings (user_id, patient_id, blood_sugar_level, monitoring_date, entered_by_admin)
        VALUES 
        ($1, 'USR001', 95, '2024-01-15', false),
        ($1, 'USR001', 88, '2024-01-10', false),
        ($1, 'USR001', 92, '2024-01-05', false)
      `, [userId]);

      await pool.query(`
        INSERT INTO body_temperature_readings (user_id, patient_id, temperature, monitoring_date, entered_by_admin)
        VALUES 
        ($1, 'USR001', 98.6, '2024-01-15', false),
        ($1, 'USR001', 97.8, '2024-01-10', false),
        ($1, 'USR001', 98.2, '2024-01-05', false)
      `, [userId]);

      // Add sample family member
      await pool.query(`
        INSERT INTO family_members (user_id, patient_id, full_name, age, gender, weight)
        VALUES ($1, 'FAM001', 'Sarah Doe', 28, 'female', 65)
        ON CONFLICT (patient_id) DO NOTHING
      `, [userId]);

      console.log('✅ Sample health data and family member created!');
    } else {
      console.log('ℹ️  Default test user already exists');
    }

    console.log('\n🎉 Database setup completed successfully!');
    console.log('\n📋 Summary:');
    console.log('- All tables created with proper relationships');
    console.log('- Indexes added for performance');
    console.log('- Default test ranges inserted');
    console.log('- Admin and test user accounts created');
    console.log('- Sample health data added');
    console.log('\n🚀 You can now start the server with: npm run dev');

    process.exit(0);
  } catch (error) {
    console.error('❌ Migration failed:', error);
    process.exit(1);
  }
}

runMigrations();