const generateUserId = async (pool, prefix = 'USR') => {
  let attempts = 0;
  const maxAttempts = 100;
  
  while (attempts < maxAttempts) {
    const randomNum = Math.floor(Math.random() * 999) + 1;
    const userId = `${prefix}${randomNum.toString().padStart(3, '0')}`;
    
    // Check if this ID already exists
    const checkQuery = 'SELECT id FROM users WHERE user_id = $1 UNION SELECT user_id FROM family_members WHERE patient_id = $1';
    const result = await pool.query(checkQuery, [userId]);
    
    if (result.rows.length === 0) {
      return userId;
    }
    
    attempts++;
  }
  
  throw new Error('Unable to generate unique user ID');
};

const generateFamilyMemberId = async (pool) => {
  return generateUserId(pool, 'FAM');
};

const formatHealthReading = (reading) => {
  return {
    ...reading,
    monitoring_date: reading.monitoring_date.toISOString().split('T')[0],
    created_at: reading.created_at.toISOString()
  };
};

const calculateHealthStatus = (value, type) => {
  switch (type) {
    case 'systolic':
      if (value >= 140) return 'High';
      if (value >= 130) return 'Elevated';
      return 'Normal';
    
    case 'diastolic':
      if (value >= 90) return 'High';
      if (value >= 80) return 'Elevated';
      return 'Normal';
    
    case 'blood_sugar':
      if (value >= 126) return 'High';
      if (value >= 100) return 'Elevated';
      return 'Normal';
    
    case 'temperature':
      if (value >= 100.4) return 'Fever';
      if (value >= 99.5) return 'Elevated';
      if (value < 97.0) return 'Low';
      return 'Normal';
    
    default:
      return 'Unknown';
  }
};

module.exports = {
  generateUserId,
  generateFamilyMemberId,
  formatHealthReading,
  calculateHealthStatus
};