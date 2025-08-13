import React, { useState, useEffect } from 'react';
import { Plus, Edit, Save, X, Settings } from 'lucide-react';
import { apiClient } from '../../lib/api';
import { TestRange } from '../../types';

export function TestRanges() {
  const [testRanges, setTestRanges] = useState<TestRange[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [showAddForm, setShowAddForm] = useState(false);
  const [formData, setFormData] = useState({
    test_name: '',
    min_value: '',
    max_value: '',
    unit: '',
  });

  useEffect(() => {
    fetchTestRanges();
  }, []);

  const fetchTestRanges = async () => {
    try {
      const data = await apiClient.getTestRanges();
      setTestRanges(data);
    } catch (error) {
      console.error('Error fetching test ranges:', error);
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
          test_name: 'Blood Pressure (Diastolic)',
          min_value: 60,
          max_value: 80,
          unit: 'mmHg',
          created_at: new Date().toISOString(),
        },
        {
          id: '3',
          test_name: 'Blood Sugar (Fasting)',
          min_value: 70,
          max_value: 100,
          unit: 'mg/dL',
          created_at: new Date().toISOString(),
        },
        {
          id: '4',
          test_name: 'Body Temperature',
          min_value: 97.0,
          max_value: 99.5,
          unit: '°F',
          created_at: new Date().toISOString(),
        },
      ]);
    }
    setLoading(false);
  };

  const handleAdd = async () => {
    try {
      await apiClient.createTestRange({
        test_name: formData.test_name,
        min_value: parseFloat(formData.min_value),
        max_value: parseFloat(formData.max_value),
        unit: formData.unit,
      });
      fetchTestRanges();
      setShowAddForm(false);
      setFormData({ test_name: '', min_value: '', max_value: '', unit: '' });
    } catch (error) {
      console.error('Error adding test range:', error);
    }
  };

  const handleUpdate = async (id: string) => {
    const range = testRanges.find(r => r.id === id);
    if (!range) return;

    try {
      await apiClient.updateTestRange(id, {
        test_name: range.test_name,
        min_value: range.min_value,
        max_value: range.max_value,
        unit: range.unit,
      });
      setEditingId(null);
      fetchTestRanges();
    } catch (error) {
      console.error('Error updating test range:', error);
    }
  };

  const handleEdit = (range: TestRange, field: string, value: string) => {
    setTestRanges(prev => prev.map(r => 
      r.id === range.id 
        ? { ...r, [field]: field.includes('value') ? parseFloat(value) || 0 : value }
        : r
    ));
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
            <div className="bg-gradient-to-r from-sky-500 to-emerald-500 p-3 rounded-lg">
              <Settings className="h-6 w-6 text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Manage Test Ranges</h1>
              <p className="text-gray-600">Configure normal ranges for health tests</p>
            </div>
          </div>
          <button
            onClick={() => setShowAddForm(true)}
            className="flex items-center space-x-2 px-4 py-2 bg-sky-500 text-white rounded-lg hover:bg-sky-600 transition-colors"
          >
            <Plus className="h-4 w-4" />
            <span>Add Range</span>
          </button>
        </div>
      </div>

      {/* Add Form */}
      {showAddForm && (
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Add New Test Range</h2>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <input
              type="text"
              placeholder="Test Name"
              value={formData.test_name}
              onChange={(e) => setFormData({ ...formData, test_name: e.target.value })}
              className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-sky-500 focus:border-transparent"
            />
            <input
              type="number"
              placeholder="Min Value"
              value={formData.min_value}
              onChange={(e) => setFormData({ ...formData, min_value: e.target.value })}
              className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-sky-500 focus:border-transparent"
            />
            <input
              type="number"
              placeholder="Max Value"
              value={formData.max_value}
              onChange={(e) => setFormData({ ...formData, max_value: e.target.value })}
              className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-sky-500 focus:border-transparent"
            />
            <input
              type="text"
              placeholder="Unit"
              value={formData.unit}
              onChange={(e) => setFormData({ ...formData, unit: e.target.value })}
              className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-sky-500 focus:border-transparent"
            />
          </div>
          <div className="flex space-x-3 mt-4">
            <button
              onClick={handleAdd}
              className="px-4 py-2 bg-sky-500 text-white rounded-lg hover:bg-sky-600 transition-colors"
            >
              Add Range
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

      {/* Test Ranges Table */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-200">
          <h2 className="text-lg font-semibold text-gray-900">Test Ranges</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  S/N
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Test Name
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Min Value
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Max Value
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Unit
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Creation Date
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {testRanges.map((range, index) => (
                <tr key={range.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {index + 1}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    {editingId === range.id ? (
                      <input
                        type="text"
                        value={range.test_name}
                        onChange={(e) => handleEdit(range, 'test_name', e.target.value)}
                        className="px-2 py-1 border border-gray-300 rounded text-sm"
                      />
                    ) : (
                      <span className="text-sm font-medium text-gray-900">{range.test_name}</span>
                    )}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    {editingId === range.id ? (
                      <input
                        type="number"
                        value={range.min_value}
                        onChange={(e) => handleEdit(range, 'min_value', e.target.value)}
                        className="px-2 py-1 border border-gray-300 rounded text-sm w-20"
                      />
                    ) : (
                      <span className="text-sm text-gray-900">{range.min_value}</span>
                    )}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    {editingId === range.id ? (
                      <input
                        type="number"
                        value={range.max_value}
                        onChange={(e) => handleEdit(range, 'max_value', e.target.value)}
                        className="px-2 py-1 border border-gray-300 rounded text-sm w-20"
                      />
                    ) : (
                      <span className="text-sm text-gray-900">{range.max_value}</span>
                    )}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    {editingId === range.id ? (
                      <input
                        type="text"
                        value={range.unit}
                        onChange={(e) => handleEdit(range, 'unit', e.target.value)}
                        className="px-2 py-1 border border-gray-300 rounded text-sm w-16"
                      />
                    ) : (
                      <span className="text-sm text-gray-900">{range.unit}</span>
                    )}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {new Date(range.created_at).toLocaleDateString()}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                    {editingId === range.id ? (
                      <div className="flex space-x-2">
                        <button
                          onClick={() => handleUpdate(range.id)}
                          className="text-green-600 hover:text-green-900"
                        >
                          <Save className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => setEditingId(null)}
                          className="text-gray-600 hover:text-gray-900"
                        >
                          <X className="h-4 w-4" />
                        </button>
                      </div>
                    ) : (
                      <button
                        onClick={() => setEditingId(range.id)}
                        className="text-sky-600 hover:text-sky-900"
                      >
                        <Edit className="h-4 w-4" />
                      </button>
                    )}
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