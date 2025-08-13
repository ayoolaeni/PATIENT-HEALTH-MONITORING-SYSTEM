import React, { useState, useEffect } from 'react';
import { Heart, Plus, Calendar, TrendingUp } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { apiClient } from '../../lib/api';
import { useAuth } from '../../contexts/AuthContext';

interface BloodPressureReading {
  id: string;
  systolic: number;
  diastolic: number;
  pulse: number;
  monitoring_date: string;
  family_member_name?: string;
}

export function BloodPressureHistory() {
  const { user } = useAuth();
  const [readings, setReadings] = useState<BloodPressureReading[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAddForm, setShowAddForm] = useState(false);
  const [formData, setFormData] = useState({
    systolic: '',
    diastolic: '',
    pulse: '',
    monitoring_date: new Date().toISOString().split('T')[0],
    family_member_id: '',
  });

  useEffect(() => {
    if (user) {
      fetchReadings();
    }
  }, [user]);

  const fetchReadings = async () => {
    try {
      const data = await apiClient.getBloodPressureReadings();
      setReadings(data);
    } catch (error) {
      console.error('Error fetching blood pressure readings:', error);
      // Mock data for demo
      setReadings([
        {
          id: '1',
          systolic: 120,
          diastolic: 80,
          pulse: 72,
          monitoring_date: new Date().toISOString(),
        },
        {
          id: '2',
          systolic: 118,
          diastolic: 78,
          pulse: 68,
          monitoring_date: new Date(Date.now() - 86400000).toISOString(),
        },
        {
          id: '3',
          systolic: 122,
          diastolic: 82,
          pulse: 75,
          monitoring_date: new Date(Date.now() - 172800000).toISOString(),
        },
      ]);
    }
    setLoading(false);
  };

  const handleAdd = async () => {
    try {
      try {
        await apiClient.createBloodPressureReading({
          patient_id: user!.user_id || user!.id,
          systolic: parseInt(formData.systolic),
          diastolic: parseInt(formData.diastolic),
          pulse: parseInt(formData.pulse),
          monitoring_date: formData.monitoring_date,
          family_member_id: formData.family_member_id || null,
        });
        fetchReadings();
        setShowAddForm(false);
        setFormData({
          systolic: '',
          diastolic: '',
          pulse: '',
          monitoring_date: new Date().toISOString().split('T')[0],
          family_member_id: '',
        });
      } catch (error) {
        // Add to local mock data if API fails
        const newReading = {
          id: Date.now().toString(),
          systolic: parseInt(formData.systolic),
          diastolic: parseInt(formData.diastolic),
          pulse: parseInt(formData.pulse),
          monitoring_date: formData.monitoring_date,
        };
        setReadings(prev => [newReading, ...prev]);
        setShowAddForm(false);
        setFormData({
          systolic: '',
          diastolic: '',
          pulse: '',
          monitoring_date: new Date().toISOString().split('T')[0],
          family_member_id: '',
        });
      }
    } catch (error) {
      console.error('Error adding blood pressure reading:', error);
    }
  };

  const chartData = readings.map(reading => ({
    date: new Date(reading.monitoring_date).toLocaleDateString(),
    systolic: reading.systolic,
    diastolic: reading.diastolic,
    pulse: reading.pulse,
  })).reverse();

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-sky-500"></div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Page Header */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="bg-gradient-to-r from-red-500 to-red-600 p-3 rounded-lg">
              <Heart className="h-6 w-6 text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Blood Pressure History</h1>
              <p className="text-gray-600">Track your blood pressure readings over time</p>
            </div>
          </div>
          <button
            onClick={() => setShowAddForm(true)}
            className="flex items-center space-x-2 px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors"
          >
            <Plus className="h-4 w-4" />
            <span>Add Reading</span>
          </button>
        </div>
      </div>

      {/* Add Form */}
      {showAddForm && (
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Add Blood Pressure Reading</h2>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <input
              type="number"
              placeholder="Systolic (mmHg)"
              value={formData.systolic}
              onChange={(e) => setFormData({ ...formData, systolic: e.target.value })}
              className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
            />
            <input
              type="number"
              placeholder="Diastolic (mmHg)"
              value={formData.diastolic}
              onChange={(e) => setFormData({ ...formData, diastolic: e.target.value })}
              className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
            />
            <input
              type="number"
              placeholder="Pulse (bpm)"
              value={formData.pulse}
              onChange={(e) => setFormData({ ...formData, pulse: e.target.value })}
              className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
            />
            <input
              type="date"
              value={formData.monitoring_date}
              onChange={(e) => setFormData({ ...formData, monitoring_date: e.target.value })}
              className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
            />
          </div>
          <div className="flex space-x-3 mt-4">
            <button
              onClick={handleAdd}
              className="px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors"
            >
              Add Reading
            </button>
            <button
              onClick={() => setShowAddForm(false)}
              className="px-4 py-2 bg-gray-500 text-white rounded-lg hover:bg-gray-600 transition-colors"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* Chart */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
        <h2 className="text-xl font-semibold text-gray-900 mb-6 flex items-center space-x-2">
          <TrendingUp className="h-5 w-5 text-red-500" />
          <span>Blood Pressure Trends</span>
        </h2>
        <div className="h-80">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="date" />
              <YAxis />
              <Tooltip />
              <Line type="monotone" dataKey="systolic" stroke="#ef4444" strokeWidth={2} name="Systolic" />
              <Line type="monotone" dataKey="diastolic" stroke="#f97316" strokeWidth={2} name="Diastolic" />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Readings Table */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-200">
          <h2 className="text-lg font-semibold text-gray-900">Recent Readings</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Date
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Systolic
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Diastolic
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Pulse
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {readings.map((reading) => (
                <tr key={reading.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {new Date(reading.monitoring_date).toLocaleDateString()}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                    {reading.systolic} mmHg
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                    {reading.diastolic} mmHg
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {reading.pulse} bpm
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                      reading.systolic >= 140 || reading.diastolic >= 90
                        ? 'text-red-600 bg-red-50'
                        : reading.systolic >= 130 || reading.diastolic >= 80
                        ? 'text-orange-600 bg-orange-50'
                        : 'text-green-600 bg-green-50'
                    }`}>
                      {reading.systolic >= 140 || reading.diastolic >= 90
                        ? 'High'
                        : reading.systolic >= 130 || reading.diastolic >= 80
                        ? 'Elevated'
                        : 'Normal'}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}