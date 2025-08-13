import React, { useState } from 'react';
import { FileText, Search, Heart, Droplet, Thermometer, User, Calendar, Save } from 'lucide-react';
import { apiClient } from '../../lib/api';

interface PatientInfo {
  id: string;
  user_id: string;
  full_name: string;
  email: string;
  contact_number: string;
}

export function InputReports() {
  const [activeTab, setActiveTab] = useState<'blood-pressure' | 'blood-sugar' | 'temperature'>('blood-pressure');
  const [patientId, setPatientId] = useState('');
  const [patientInfo, setPatientInfo] = useState<PatientInfo | null>(null);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');

  // Blood Pressure Form
  const [bpData, setBpData] = useState({
    systolic: '',
    diastolic: '',
    pulse: '',
    monitoring_date: new Date().toISOString().split('T')[0],
    admin_notes: '',
  });

  // Blood Sugar Form
  const [bsData, setBsData] = useState({
    blood_sugar_level: '',
    monitoring_date: new Date().toISOString().split('T')[0],
    admin_notes: '',
  });

  // Temperature Form
  const [tempData, setTempData] = useState({
    temperature: '',
    monitoring_date: new Date().toISOString().split('T')[0],
    admin_notes: '',
  });

  const searchPatient = async () => {
    if (!patientId.trim()) {
      setError('Please enter a Patient ID');
      return;
    }

    setLoading(true);
    setError('');
    
    try {
      // Try to find patient via API first
      try {
        const patient = await apiClient.findPatientById(patientId);
        setPatientInfo(patient);
        setSuccess(''); // Clear any previous success messages
      } catch (apiError) {
        // Fallback: Check if it's a demo user
        if (patientId.toUpperCase() === 'USR001') {
          setPatientInfo({
            id: 'user-1',
            user_id: 'USR001',
            full_name: 'John Doe',
            email: 'user@femoroj.com',
            contact_number: '+1234567891',
          });
          setSuccess('');
        } else if (patientId.toUpperCase() === 'ADM001') {
          setPatientInfo({
            id: 'admin-1',
            user_id: 'ADM001',
            full_name: 'System Administrator',
            email: 'admin@femoroj.com',
            contact_number: '+1234567890',
          });
          setSuccess('');
        } else {
          throw apiError; // Re-throw if not a demo user
        }
      }
    } catch (err) {
      console.error('Patient lookup error:', err);
      setError('Patient not found. Please check the ID and try again.');
      setPatientInfo(null);
    } finally {
      setLoading(false);
    }
  };

  const submitBloodPressure = async () => {
    if (!patientInfo) return;
    
    setLoading(true);
    setError('');
    setSuccess('');

    try {
      await apiClient.createBloodPressureReading({
        patient_id: patientInfo.user_id,
        systolic: parseInt(bpData.systolic),
        diastolic: parseInt(bpData.diastolic),
        pulse: parseInt(bpData.pulse),
        monitoring_date: bpData.monitoring_date,
        admin_notes: bpData.admin_notes,
      });

      setSuccess('Blood pressure reading added successfully!');
      setBpData({
        systolic: '',
        diastolic: '',
        pulse: '',
        monitoring_date: new Date().toISOString().split('T')[0],
        admin_notes: '',
      });
    } catch (err) {
      setError('Failed to add blood pressure reading. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const submitBloodSugar = async () => {
    if (!patientInfo) return;
    
    setLoading(true);
    setError('');
    setSuccess('');

    try {
      await apiClient.createBloodSugarReading({
        patient_id: patientInfo.user_id,
        blood_sugar_level: parseFloat(bsData.blood_sugar_level),
        monitoring_date: bsData.monitoring_date,
        admin_notes: bsData.admin_notes,
      });

      setSuccess('Blood sugar reading added successfully!');
      setBsData({
        blood_sugar_level: '',
        monitoring_date: new Date().toISOString().split('T')[0],
        admin_notes: '',
      });
    } catch (err) {
      setError('Failed to add blood sugar reading. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const submitTemperature = async () => {
    if (!patientInfo) return;
    
    setLoading(true);
    setError('');
    setSuccess('');

    try {
      await apiClient.createTemperatureReading({
        patient_id: patientInfo.user_id,
        temperature: parseFloat(tempData.temperature),
        monitoring_date: tempData.monitoring_date,
        admin_notes: tempData.admin_notes,
      });

      setSuccess('Temperature reading added successfully!');
      setTempData({
        temperature: '',
        monitoring_date: new Date().toISOString().split('T')[0],
        admin_notes: '',
      });
    } catch (err) {
      setError('Failed to add temperature reading. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* Page Header */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
        <div className="flex items-center space-x-3">
          <div className="bg-gradient-to-r from-sky-500 to-emerald-500 p-3 rounded-lg">
            <FileText className="h-6 w-6 text-white" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Input Patient Reports</h1>
            <p className="text-gray-600">Enter health readings for patients using their ID number</p>
          </div>
        </div>
      </div>

      {/* Patient Search */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center space-x-2">
          <Search className="h-5 w-5 text-sky-500" />
          <span>Find Patient</span>
        </h2>
        
        <div className="flex space-x-4 mb-4">
          <div className="flex-1">
            <input
              type="text"
              placeholder="Enter Patient ID (e.g., USR001)"
              value={patientId}
              onChange={(e) => setPatientId(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-sky-500 focus:border-transparent"
            />
          </div>
          <button
            onClick={searchPatient}
            disabled={loading}
            className="px-6 py-2 bg-sky-500 text-white rounded-lg hover:bg-sky-600 disabled:opacity-50 transition-colors"
          >
            {loading ? 'Searching...' : 'Search'}
          </button>
        </div>

        {/* Patient Info Display */}
        {patientInfo && (
          <div className="bg-sky-50 border border-sky-200 rounded-lg p-4">
            <h3 className="font-semibold text-sky-900 mb-2 flex items-center space-x-2">
              <User className="h-4 w-4" />
              <span>Patient Found</span>
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
              <div>
                <span className="font-medium text-sky-700">Name:</span>
                <p className="text-sky-900">{patientInfo.full_name}</p>
              </div>
              <div>
                <span className="font-medium text-sky-700">Patient ID:</span>
                <p className="text-sky-900">{patientInfo.user_id}</p>
              </div>
              <div>
                <span className="font-medium text-sky-700">Contact:</span>
                <p className="text-sky-900">{patientInfo.contact_number}</p>
              </div>
            </div>
          </div>
        )}

        {/* Error Display */}
        {error && (
          <div className="mt-4 bg-red-50 border border-red-200 rounded-lg p-4">
            <p className="text-red-800 text-sm">{error}</p>
          </div>
        )}

        {/* Demo Instructions */}
        <div className="mt-4 bg-yellow-50 border border-yellow-200 rounded-lg p-4">
          <p className="text-yellow-800 text-sm">
            <strong>Demo Mode:</strong> Use Patient ID "USR001" to test the system
          </p>
        </div>
      </div>

      {/* Report Input Forms */}
      {patientInfo && (
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
          {/* Messages */}
          {success && (
            <div className="mb-6 bg-green-50 border border-green-200 rounded-lg p-4 text-green-700">
              {success}
            </div>
          )}

          {/* Tab Navigation */}
          <div className="flex space-x-1 mb-6 bg-gray-100 p-1 rounded-lg">
            <button
              onClick={() => setActiveTab('blood-pressure')}
              className={`flex-1 flex items-center justify-center space-x-2 py-2 px-4 rounded-md transition-colors ${
                activeTab === 'blood-pressure'
                  ? 'bg-white text-red-600 shadow-sm'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              <Heart className="h-4 w-4" />
              <span>Blood Pressure</span>
            </button>
            <button
              onClick={() => setActiveTab('blood-sugar')}
              className={`flex-1 flex items-center justify-center space-x-2 py-2 px-4 rounded-md transition-colors ${
                activeTab === 'blood-sugar'
                  ? 'bg-white text-orange-600 shadow-sm'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              <Droplet className="h-4 w-4" />
              <span>Blood Sugar</span>
            </button>
            <button
              onClick={() => setActiveTab('temperature')}
              className={`flex-1 flex items-center justify-center space-x-2 py-2 px-4 rounded-md transition-colors ${
                activeTab === 'temperature'
                  ? 'bg-white text-purple-600 shadow-sm'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              <Thermometer className="h-4 w-4" />
              <span>Temperature</span>
            </button>
          </div>

          {/* Blood Pressure Form */}
          {activeTab === 'blood-pressure' && (
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-gray-900 flex items-center space-x-2">
                <Heart className="h-5 w-5 text-red-500" />
                <span>Blood Pressure Reading</span>
              </h3>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Systolic (mmHg)
                  </label>
                  <input
                    type="number"
                    value={bpData.systolic}
                    onChange={(e) => setBpData({ ...bpData, systolic: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
                    placeholder="120"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Diastolic (mmHg)
                  </label>
                  <input
                    type="number"
                    value={bpData.diastolic}
                    onChange={(e) => setBpData({ ...bpData, diastolic: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
                    placeholder="80"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Pulse (bpm)
                  </label>
                  <input
                    type="number"
                    value={bpData.pulse}
                    onChange={(e) => setBpData({ ...bpData, pulse: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
                    placeholder="72"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    <Calendar className="h-4 w-4 inline mr-1" />
                    Monitoring Date
                  </label>
                  <input
                    type="date"
                    value={bpData.monitoring_date}
                    onChange={(e) => setBpData({ ...bpData, monitoring_date: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Admin Notes (Optional)
                  </label>
                  <input
                    type="text"
                    value={bpData.admin_notes}
                    onChange={(e) => setBpData({ ...bpData, admin_notes: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
                    placeholder="Additional notes..."
                  />
                </div>
              </div>

              <button
                onClick={submitBloodPressure}
                disabled={loading || !bpData.systolic || !bpData.diastolic || !bpData.pulse}
                className="w-full bg-red-500 text-white py-3 rounded-lg font-medium hover:bg-red-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center justify-center space-x-2"
              >
                <Save className="h-4 w-4" />
                <span>{loading ? 'Saving...' : 'Save Blood Pressure Reading'}</span>
              </button>
            </div>
          )}

          {/* Blood Sugar Form */}
          {activeTab === 'blood-sugar' && (
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-gray-900 flex items-center space-x-2">
                <Droplet className="h-5 w-5 text-orange-500" />
                <span>Blood Sugar Reading</span>
              </h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Blood Sugar Level (mg/dL)
                  </label>
                  <input
                    type="number"
                    step="0.1"
                    value={bsData.blood_sugar_level}
                    onChange={(e) => setBsData({ ...bsData, blood_sugar_level: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                    placeholder="95.0"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    <Calendar className="h-4 w-4 inline mr-1" />
                    Monitoring Date
                  </label>
                  <input
                    type="date"
                    value={bsData.monitoring_date}
                    onChange={(e) => setBsData({ ...bsData, monitoring_date: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Admin Notes (Optional)
                </label>
                <input
                  type="text"
                  value={bsData.admin_notes}
                  onChange={(e) => setBsData({ ...bsData, admin_notes: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                  placeholder="Additional notes..."
                />
              </div>

              <button
                onClick={submitBloodSugar}
                disabled={loading || !bsData.blood_sugar_level}
                className="w-full bg-orange-500 text-white py-3 rounded-lg font-medium hover:bg-orange-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center justify-center space-x-2"
              >
                <Save className="h-4 w-4" />
                <span>{loading ? 'Saving...' : 'Save Blood Sugar Reading'}</span>
              </button>
            </div>
          )}

          {/* Temperature Form */}
          {activeTab === 'temperature' && (
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-gray-900 flex items-center space-x-2">
                <Thermometer className="h-5 w-5 text-purple-500" />
                <span>Body Temperature Reading</span>
              </h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Temperature (°F)
                  </label>
                  <input
                    type="number"
                    step="0.1"
                    value={tempData.temperature}
                    onChange={(e) => setTempData({ ...tempData, temperature: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                    placeholder="98.6"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    <Calendar className="h-4 w-4 inline mr-1" />
                    Monitoring Date
                  </label>
                  <input
                    type="date"
                    value={tempData.monitoring_date}
                    onChange={(e) => setTempData({ ...tempData, monitoring_date: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Admin Notes (Optional)
                </label>
                <input
                  type="text"
                  value={tempData.admin_notes}
                  onChange={(e) => setTempData({ ...tempData, admin_notes: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                  placeholder="Additional notes..."
                />
              </div>

              <button
                onClick={submitTemperature}
                disabled={loading || !tempData.temperature}
                className="w-full bg-purple-500 text-white py-3 rounded-lg font-medium hover:bg-purple-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center justify-center space-x-2"
              >
                <Save className="h-4 w-4" />
                <span>{loading ? 'Saving...' : 'Save Temperature Reading'}</span>
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}