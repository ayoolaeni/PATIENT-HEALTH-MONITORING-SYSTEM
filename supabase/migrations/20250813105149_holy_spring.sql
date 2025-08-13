-- Create database schema for Femoroj Health Monitoring System

-- Users table (both admin and regular users)
CREATE TABLE IF NOT EXISTS users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id VARCHAR(20) UNIQUE NOT NULL, -- USR001, ADM001, etc.
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    full_name VARCHAR(255) NOT NULL,
    contact_number VARCHAR(20),
    role VARCHAR(10) CHECK (role IN ('admin', 'user')) DEFAULT 'user',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Family members table
CREATE TABLE IF NOT EXISTS family_members (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    patient_id VARCHAR(20) UNIQUE NOT NULL, -- FAM001, FAM002, etc.
    full_name VARCHAR(255) NOT NULL,
    age INTEGER NOT NULL CHECK (age > 0 AND age < 150),
    gender VARCHAR(10) CHECK (gender IN ('male', 'female', 'other')),
    weight DECIMAL(5,2) CHECK (weight > 0),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Test ranges table (normal ranges for health parameters)
CREATE TABLE IF NOT EXISTS test_ranges (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    test_name VARCHAR(100) NOT NULL,
    min_value DECIMAL(10,2) NOT NULL,
    max_value DECIMAL(10,2) NOT NULL,
    unit VARCHAR(20) NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Blood pressure readings
CREATE TABLE IF NOT EXISTS blood_pressure_readings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    patient_id VARCHAR(20) NOT NULL, -- References user_id or family member patient_id
    family_member_id UUID REFERENCES family_members(id) ON DELETE SET NULL,
    systolic INTEGER NOT NULL CHECK (systolic > 0 AND systolic < 300),
    diastolic INTEGER NOT NULL CHECK (diastolic > 0 AND diastolic < 200),
    pulse INTEGER NOT NULL CHECK (pulse > 0 AND pulse < 250),
    monitoring_date DATE NOT NULL,
    entered_by_admin BOOLEAN DEFAULT FALSE,
    admin_notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Blood sugar readings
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
);

-- Body temperature readings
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
);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_users_user_id ON users(user_id);
CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
CREATE INDEX IF NOT EXISTS idx_users_role ON users(role);
CREATE INDEX IF NOT EXISTS idx_family_members_user_id ON family_members(user_id);
CREATE INDEX IF NOT EXISTS idx_family_members_patient_id ON family_members(patient_id);
CREATE INDEX IF NOT EXISTS idx_bp_readings_user_id ON blood_pressure_readings(user_id);
CREATE INDEX IF NOT EXISTS idx_bp_readings_patient_id ON blood_pressure_readings(patient_id);
CREATE INDEX IF NOT EXISTS idx_bp_readings_date ON blood_pressure_readings(monitoring_date);
CREATE INDEX IF NOT EXISTS idx_bs_readings_user_id ON blood_sugar_readings(user_id);
CREATE INDEX IF NOT EXISTS idx_bs_readings_patient_id ON blood_sugar_readings(patient_id);
CREATE INDEX IF NOT EXISTS idx_bs_readings_date ON blood_sugar_readings(monitoring_date);
CREATE INDEX IF NOT EXISTS idx_temp_readings_user_id ON body_temperature_readings(user_id);
CREATE INDEX IF NOT EXISTS idx_temp_readings_patient_id ON body_temperature_readings(patient_id);
CREATE INDEX IF NOT EXISTS idx_temp_readings_date ON body_temperature_readings(monitoring_date);

-- Insert default test ranges
INSERT INTO test_ranges (test_name, min_value, max_value, unit) VALUES
('Blood Pressure (Systolic)', 90, 120, 'mmHg'),
('Blood Pressure (Diastolic)', 60, 80, 'mmHg'),
('Blood Sugar (Fasting)', 70, 100, 'mg/dL'),
('Blood Sugar (Random)', 70, 140, 'mg/dL'),
('Body Temperature', 97.0, 99.5, '°F')
ON CONFLICT DO NOTHING;

-- Create function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Create triggers for updated_at
CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_family_members_updated_at BEFORE UPDATE ON family_members
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_test_ranges_updated_at BEFORE UPDATE ON test_ranges
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();