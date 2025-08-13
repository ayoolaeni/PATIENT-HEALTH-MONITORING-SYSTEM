import React, { useState, useEffect } from 'react';
import { Activity, Heart, Droplet, Thermometer, Users, Calendar } from 'lucide-react';
import { apiClient } from '../../lib/api';
import { useAuth } from '../../contexts/AuthContext';

export function UserDashboard() {
  const { user } = useAuth();
  const [testRanges, setTestRanges] = useState<any[]>([]);
  const [recentReadings, setRecentReadings] = useState({
    bloodPressure: null,
    bloodSugar: null,
    temperature: null,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) {
      fetchDashboardData();
    }
  }, [user]);

  const fetchDashboardData = async () => {
    try {
      const [ranges, bpReadings, bsReadings, tempReadings] = await Promise.all([
        apiClient.getTestRanges(),
        apiClient.getBloodPressureReadings(),
        apiClient.getBloodSugarReadings(),
        apiClient.getTemperatureReadings(),
      ]);

      setTestRanges(ranges);
      setRecentReadings({
        bloodPressure: bpReadings[0] || null,
        bloodSugar: bsReadings[0] || null,
        temperature: tempReadings[0] || null,
      });
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
      // Use mock data for demo
      setTestRanges([
        {
          id: '1',
          test_name: 'Blood Pressure (Systolic)',
          min_value: 90,
          max_value: 120,
          unit: 'mmHg',
          created_at: new Date().toISOString(),
        },
        {
          id: '2',
          test_name: 'Blood Sugar (Fasting)',
          min_value: 70,
          max_value: 100,
          unit: 'mg/dL',
          created_at: new Date().toISOString(),
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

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
        <div className="flex items-center space-x-3">
          <div className="bg-gradient-to-r from-sky-500 to-emerald-500 p-3 rounded-lg">
            <Activity className="h-6 w-6 text-white" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Health Dashboard</h1>
            <p className="text-gray-600">
              Patient ID: <span className="font-semibold text-sky-600">{user?.user_id}</span> | 
              Monitor your health metrics and view test ranges
            </p>
          </div>
        </div>
      </div>

      {/* Recent Readings */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
          <div className="flex items-center space-x-3 mb-4">
            <div className="bg-red-100 p-2 rounded-lg">
              <Heart className="h-5 w-5 text-red-600" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900">Blood Pressure</h3>
          </div>
          {recentReadings.bloodPressure ? (
            <div className="space-y-2">
              <p className="text-2xl font-bold text-gray-900">
                {recentReadings.bloodPressure.systolic}/{recentReadings.bloodPressure.diastolic}
              </p>
              <p className="text-sm text-gray-500">
                Pulse: {recentReadings.bloodPressure.pulse} bpm
              </p>
              <p className="text-xs text-gray-400">
                {new Date(recentReadings.bloodPressure.monitoring_date).toLocaleDateString()}
              </p>
            </div>
          ) : (
            <p className="text-gray-500">No recent readings</p>
          )}
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
          <div className="flex items-center space-x-3 mb-4">
            <div className="bg-orange-100 p-2 rounded-lg">
              <Droplet className="h-5 w-5 text-orange-600" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900">Blood Sugar</h3>
          </div>
          {recentReadings.bloodSugar ? (
            <div className="space-y-2">
              <p className="text-2xl font-bold text-gray-900">
                {recentReadings.bloodSugar.blood_sugar_level} mg/dL
              </p>
              <p className="text-xs text-gray-400">
                {new Date(recentReadings.bloodSugar.monitoring_date).toLocaleDateString()}
              </p>
            </div>
          ) : (
            <p className="text-gray-500">No recent readings</p>
          )}
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
          <div className="flex items-center space-x-3 mb-4">
            <div className="bg-purple-100 p-2 rounded-lg">
              <Thermometer className="h-5 w-5 text-purple-600" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900">Body Temperature</h3>
          </div>
          {recentReadings.temperature ? (
            <div className="space-y-2">
              <p className="text-2xl font-bold text-gray-900">
                {recentReadings.temperature.temperature}°F
              </p>
              <p className="text-xs text-gray-400">
                {new Date(recentReadings.temperature.monitoring_date).toLocaleDateString()}
              </p>
            </div>
          ) : (
            <p className="text-gray-500">No recent readings</p>
          )}
        </div>
      </div>

      {/* Test Ranges */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
        <h2 className="text-xl font-semibold text-gray-900 mb-6 flex items-center space-x-2">
          <Activity className="h-5 w-5 text-sky-500" />
          <span>Normal Test Ranges</span>
        </h2>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {testRanges.map((range) => (
            <div key={range.id} className="border border-gray-200 rounded-lg p-4 hover:border-sky-300 transition-colors">
              <h3 className="font-semibold text-gray-900 mb-2">{range.test_name}</h3>
              <div className="space-y-1">
                <p className="text-sm text-gray-600">
                  Range: {range.min_value} - {range.max_value} {range.unit}
                </p>
                <p className="text-xs text-gray-400">
                  Updated: {new Date(range.created_at).toLocaleDateString()}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}