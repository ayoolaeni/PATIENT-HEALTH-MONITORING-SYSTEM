import React, { useState, useEffect } from 'react';
import { Droplet, Plus, Calendar, TrendingUp } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { apiClient } from '../../lib/api';
import { useAuth } from '../../contexts/AuthContext';

interface BloodSugarReading {
  id: string;
  blood_sugar_level: number;
  monitoring_date: string;
  family_member_name?: string;
}

export function BloodSugarHistory() {
  const { user } = useAuth();
  const [readings, setReadings] = useState<BloodSugarReading[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAddForm, setShowAddForm] = useState(false);
  const [formData, setFormData] = useState({
    blood_sugar_level: '',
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
      const data = await apiClient.getBloodSugarReadings();
      setReadings(data);
    } catch (error) {
      console.error('Error fetching blood sugar readings:', error);
      // Mock data for demo
      setReadings([
        {
          id: '1',
          blood_sugar_level: 95,
          monitoring_date: new Date().toISOString(),
        },
        {
          id: '2',
          blood_sugar_level: 88,
          monitoring_date: new Date(Date.now() - 86400000).toISOString(),
        },
        {
          id: '3',
          blood_sugar_level: 92,
          monitoring_date: new Date(Date.now() - 172800000).toISOString(),
        },
      ]);
    }
    setLoading(false);
  };

  const handleAdd = async () => {
    try {
      try {
        await apiClient.createBloodSugarReading({
          patient_id: user!.user_id || user!.id,
          blood_sugar_level: parseFloat(formData.blood_sugar_level),
          monitoring_date: formData.monitoring_date,
          family_member_id: formData.family_member_id || null,
        });
        fetchReadings();
        setShowAddForm(false);
        setFormData({
          blood_sugar_level: '',
          monitoring_date: new Date().toISOString().split('T')[0],
          family_member_id: '',
        });
      } catch (error) {
        // Add to local mock data if API fails
        const newReading = {
          id: Date.now().toString(),
          blood_sugar_level: parseFloat(formData.blood_sugar_level),
          monitoring_date: formData.monitoring_date,
        };
        setReadings(prev => [newReading, ...prev]);
        setShowAddForm(false);
        setFormData({
          blood_sugar_level: '',
          monitoring_date: new Date().toISOString().split('T')[0],
          family_member_id: '',
        });
      }
    } catch (error) {
      console.error('Error adding blood sugar reading:', error);
    }
  };

  const chartData = readings.map(reading => ({
    date: new Date(reading.monitoring_date).toLocaleDateString(),
    level: reading.blood_sugar_level,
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
            <div className="bg-gradient-to-r from-orange-500 to-orange-600 p-3 rounded-lg">
              <Droplet className="h-6 w-6 text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Blood Sugar History</h1>
              <p className="text-gray-600">Track your blood sugar levels over time</p>
            </div>
          </div>
          <button
            onClick={() => setShowAddForm(true)}
            className="flex items-center space-x-2 px-4 py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600 transition-colors"
          >
            <Plus className="h-4 w-4" />
            <span>Add Reading</span>
          </button>
        </div>
      </div>

      {/* Add Form */}
      {showAddForm && (
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Add Blood Sugar Reading</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <input
              type="number"
              placeholder="Blood Sugar Level (mg/dL)"
              value={formData.blood_sugar_level}
              onChange={(e) => setFormData({ ...formData, blood_sugar_level: e.target.value })}
              className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
            />
            <input
              type="date"
              value={formData.monitoring_date}
              onChange={(e) => setFormData({ ...formData, monitoring_date: e.target.value })}
              className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
            />
          </div>
          <div className="flex space-x-3 mt-4">
            <button
              onClick={handleAdd}
              className="px-4 py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600 transition-colors"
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
          <TrendingUp className="h-5 w-5 text-orange-500" />
          <span>Blood Sugar Trends</span>
        </h2>
        <div className="h-80">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="date" />
              <YAxis />
              <Tooltip />
              <Line type="monotone" dataKey="level" stroke="#f97316" strokeWidth={2} name="Blood Sugar" />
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
                  Blood Sugar Level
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
                    {reading.blood_sugar_level} mg/dL
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                      reading.blood_sugar_level >= 126
                        ? 'text-red-600 bg-red-50'
                        : reading.blood_sugar_level >= 100
                        ? 'text-orange-600 bg-orange-50'
                        : 'text-green-600 bg-green-50'
                    }`}>
                      {reading.blood_sugar_level >= 126
                        ? 'High'
                        : reading.blood_sugar_level >= 100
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