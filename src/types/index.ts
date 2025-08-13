export interface User {
  id: string;
  user_id: string; // Unique ID number for patients
  email: string;
  full_name: string;
  contact_number: string;
  role: 'admin' | 'user';
  created_at: string;
}

export interface FamilyMember {
  id: string;
  user_id: string;
  patient_id: string; // Unique ID for family members
  full_name: string;
  age: number;
  gender: 'male' | 'female' | 'other';
  weight?: number;
  created_at: string;
}

export interface BloodPressureReading {
  id: string;
  user_id: string;
  patient_id: string; // ID used by admin to input data
  family_member_id?: string;
  systolic: number;
  diastolic: number;
  pulse: number;
  monitoring_date: string;
  entered_by_admin: boolean;
  admin_notes?: string;
  created_at: string;
}

export interface BloodSugarReading {
  id: string;
  user_id: string;
  patient_id: string;
  family_member_id?: string;
  blood_sugar_level: number;
  monitoring_date: string;
  entered_by_admin: boolean;
  admin_notes?: string;
  created_at: string;
}

export interface BodyTemperatureReading {
  id: string;
  user_id: string;
  patient_id: string;
  family_member_id?: string;
  temperature: number;
  monitoring_date: string;
  entered_by_admin: boolean;
  admin_notes?: string;
  created_at: string;
}

export interface TestRange {
  id: string;
  test_name: string;
  min_value: number;
  max_value: number;
  unit: string;
  created_at: string;
}