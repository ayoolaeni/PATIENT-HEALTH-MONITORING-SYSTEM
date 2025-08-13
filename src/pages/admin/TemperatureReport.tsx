import React, { useState, useEffect } from 'react';
import { Thermometer, Calendar, Filter, Download } from 'lucide-react';
import { apiClient } from '../../lib/api';

interface TemperatureReport {
  id: string;
  user_name: string;
  age: number;
  gender: string;
  temperature: number;
  monitoring_date: string;
  date_range: string;
}

export function TemperatureReport() {
  const [reports, setReports] = useState<TemperatureReport[]>([]);
  const [loading, setLoading] = useState(true);
  const [dateRange, setDateRange] = useState({
    startDate: '',
    endDate: '',
  });

  useEffect(() => {
    fetchTemperatureReports();
  }, []);

  const fetchTemperatureReports = async () => {
    try {
      const data = await apiClient.getTemperatureReadings();
      setReports(data);
    } catch (error) {
      console.error('Error fetching temperature reports:', error);
      // Mock data for demo
      setReports([
        {
          id: '1',
          user_name: 'John Doe',
          age: 45,
          gender: 'male',
          temperature: 98.6,
          monitoring_date: new Date().toISOString(),
          date_range: '2024-01-01 to 2024-12-31',
        },
        {
          id: '2',
          user_name: 'Jane Smith',
          age: 38,
          gender: 'female',
          temperature: 97.8,
          monitoring_date: new Date(Date.now() - 86400000).toISOString(),
          date_range: '2024-01-01 to 2024-12-31',
        },
        {
          id: '3',
          user_name: 'Mike Johnson',
          age: 52,
          gender: 'male',
          temperature: 99.2,
          monitoring_date: new Date(Date.now() - 172800000).toISOString(),
          date_range: '2024-01-01 to 2024-12-31',
        },
      ]);
    }
    setLoading(false);
  };

  const handleFilter = () => {
    console.log('Filtering by date range:', dateRange);
  };

  const handleExport = () => {
    console.log('Exporting temperature report');
  };

  const getStatusColor = (temp: number) => {
    if (temp >= 100.4) return 'text-red-600 bg-red-50';
    if (temp >= 99.5) return 'text-orange-600 bg-orange-50';
    if (temp < 97.0) return 'text-blue-600 bg-blue-50';
    return 'text-green-600 bg-green-50';
  };

  const getStatusText = (temp: number) => {
    if (temp >= 100.4) return 'Fever';
    if (temp >= 99.5) return 'Elevated';
    if (temp < 97.0) return 'Low';
    return 'Normal';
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
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="bg-gradient-to-r from-purple-500 to-purple-600 p-3 rounded-lg">
              <Thermometer className="h-6 w-6 text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Body Temperature Report</h1>
              <p className="text-gray-600">Monitor body temperature readings across all users</p>
            </div>
          </div>
          <button
            onClick={handleExport}
            className="flex items-center space-x-2 px-4 py-2 bg-sky-500 text-white rounded-lg hover:bg-sky-600 transition-colors"
          >
            <Download className="h-4 w-4" />
            <span>Export Report</span>
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center space-x-2">
          <Filter className="h-5 w-5 text-sky-500" />
          <span>Filter Reports</span>
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Start Date</label>
            <input
              type="date"
              value={dateRange.startDate}
              onChange={(e) => setDateRange({ ...dateRange, startDate: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-sky-500 focus:border-transparent"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">End Date</label>
            <input
              type="date"
              value={dateRange.endDate}
              onChange={(e) => setDateRange({ ...dateRange, endDate: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-sky-500 focus:border-transparent"
            />
          </div>
          <div className="flex items-end">
            <button
              onClick={handleFilter}
              className="w-full px-4 py-2 bg-sky-500 text-white rounded-lg hover:bg-sky-600 transition-colors"
            >
              Apply Filter
            </button>
          </div>
        </div>
      </div>

      {/* Reports Table */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-200">
          <h2 className="text-lg font-semibold text-gray-900">
            Temperature Readings ({reports.length})
          </h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Name
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Age
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Gender
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Date Range
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Temperature
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Monitoring Date
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {reports.map((report) => (
                <tr key={report.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className="text-sm font-medium text-gray-900">{report.user_name}</span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {report.age}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 capitalize">
                    {report.gender}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {report.date_range}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                    {report.temperature}°F
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {new Date(report.monitoring_date).toLocaleDateString()}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(report.temperature)}`}>
                      {getStatusText(report.temperature)}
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