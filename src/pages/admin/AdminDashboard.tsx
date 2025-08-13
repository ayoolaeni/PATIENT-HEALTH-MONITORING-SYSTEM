import React, { useState, useEffect } from 'react';
import { Users, Activity, Heart, Droplet, Thermometer, TrendingUp } from 'lucide-react';
import { apiClient } from '../../lib/api';

interface DashboardStats {
  totalUsers: number;
  totalStaff: number;
  totalBPReadings: number;
  totalBSReadings: number;
  totalTempReadings: number;
}

export function AdminDashboard() {
  const [stats, setStats] = useState<DashboardStats>({
    totalUsers: 0,
    totalStaff: 0,
    totalBPReadings: 0,
    totalBSReadings: 0,
    totalTempReadings: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardStats();
  }, []);

  const fetchDashboardStats = async () => {
    try {
      const statsData = await apiClient.getUserStats();

      setStats({
        totalUsers: statsData.totalUsers || 0,
        totalStaff: statsData.totalStaff || 0,
        totalBPReadings: statsData.totalBPReadings || 0,
        totalBSReadings: statsData.totalBSReadings || 0,
        totalTempReadings: statsData.totalTempReadings || 0,
      });
    } catch (error) {
      console.error('Error fetching dashboard stats:', error);
      // Use mock data for demo purposes
      setStats({
        totalUsers: 25,
        totalStaff: 3,
        totalBPReadings: 150,
        totalBSReadings: 120,
        totalTempReadings: 80,
      });
    } finally {
      setLoading(false);
    }
  };

  const statCards = [
    {
      title: 'Total Registered Users',
      value: stats.totalUsers,
      icon: Users,
      color: 'from-blue-500 to-blue-600',
      bgColor: 'bg-blue-50',
      textColor: 'text-blue-700',
    },
    {
      title: 'Total Staff Members',
      value: stats.totalStaff,
      icon: Activity,
      color: 'from-emerald-500 to-emerald-600',
      bgColor: 'bg-emerald-50',
      textColor: 'text-emerald-700',
    },
    {
      title: 'Blood Pressure Entries',
      value: stats.totalBPReadings,
      icon: Heart,
      color: 'from-red-500 to-red-600',
      bgColor: 'bg-red-50',
      textColor: 'text-red-700',
    },
    {
      title: 'Blood Sugar Entries',
      value: stats.totalBSReadings,
      icon: Droplet,
      color: 'from-orange-500 to-orange-600',
      bgColor: 'bg-orange-50',
      textColor: 'text-orange-700',
    },
    {
      title: 'Temperature Entries',
      value: stats.totalTempReadings,
      icon: Thermometer,
      color: 'from-purple-500 to-purple-600',
      bgColor: 'bg-purple-50',
      textColor: 'text-purple-700',
    },
  ];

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
            <TrendingUp className="h-6 w-6 text-white" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Administrator Dashboard</h1>
            <p className="text-gray-600">Overview of system health and user activity</p>
          </div>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-6">
        {statCards.map((card, index) => (
          <div key={index} className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between mb-4">
              <div className={`p-3 rounded-lg ${card.bgColor}`}>
                <card.icon className={`h-6 w-6 ${card.textColor}`} />
              </div>
            </div>
            <div>
              <p className="text-sm font-medium text-gray-600 mb-1">{card.title}</p>
              <p className="text-3xl font-bold text-gray-900">{card.value.toLocaleString()}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Recent Activity */}
      <div className="grid lg:grid-cols-2 gap-8">
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center space-x-2">
            <Activity className="h-5 w-5 text-sky-500" />
            <span>Recent User Registrations</span>
          </h2>
          <div className="space-y-3">
            <div className="flex items-center justify-between py-3 border-b border-gray-100">
              <div>
                <p className="font-medium text-gray-900">System Overview</p>
                <p className="text-sm text-gray-500">Total active users in system</p>
              </div>
              <span className="text-2xl font-bold text-sky-600">{stats.totalUsers}</span>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center space-x-2">
            <Heart className="h-5 w-5 text-red-500" />
            <span>Health Monitoring Overview</span>
          </h2>
          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <span className="text-gray-600">Blood Pressure</span>
              <span className="font-semibold text-gray-900">{stats.totalBPReadings} readings</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-600">Blood Sugar</span>
              <span className="font-semibold text-gray-900">{stats.totalBSReadings} readings</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-600">Body Temperature</span>
              <span className="font-semibold text-gray-900">{stats.totalTempReadings} readings</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}