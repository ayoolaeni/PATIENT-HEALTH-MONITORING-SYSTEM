import React, { useState, useEffect } from 'react';
import { Plus, Edit, Trash2, Users, Save, X } from 'lucide-react';
import { apiClient } from '../../lib/api';
import { useAuth } from '../../contexts/AuthContext';
import { FamilyMember } from '../../types';

export function FamilyManagement() {
  const { user } = useAuth();
  const [familyMembers, setFamilyMembers] = useState<FamilyMember[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    full_name: '',
    age: '',
    gender: 'male' as 'male' | 'female' | 'other',
    weight: '',
  });

  useEffect(() => {
    if (user) {
      fetchFamilyMembers();
    }
  }, [user]);

  const fetchFamilyMembers = async () => {
    try {
      const data = await apiClient.getFamilyMembers();
      setFamilyMembers(data);
    } catch (error) {
      console.error('Error fetching family members:', error);
      // Use mock data for demo
      setFamilyMembers([
        {
          id: '1',
          user_id: user!.id,
          full_name: 'Sarah Johnson',
          age: 28,
          gender: 'female',
          weight: 65,
          created_at: new Date().toISOString(),
        },
        {
          id: '2',
          user_id: user!.id,
          full_name: 'Michael Johnson',
          age: 8,
          gender: 'male',
          weight: 30,
          created_at: new Date().toISOString(),
        },
      ]);
    }
    setLoading(false);
  };

  const handleAdd = async () => {
    try {
      await apiClient.createFamilyMember({
        full_name: formData.full_name,
        age: parseInt(formData.age),
        gender: formData.gender,
        weight: formData.weight ? parseFloat(formData.weight) : null,
      });
      fetchFamilyMembers();
      setShowAddForm(false);
      setFormData({ full_name: '', age: '', gender: 'male', weight: '' });
    } catch (error) {
      console.error('Error adding family member:', error);
    }
  };

  const handleDelete = async (id: string) => {
    if (confirm('Are you sure you want to remove this family member?')) {
      try {
        await apiClient.deleteFamilyMember(id);
        fetchFamilyMembers();
      } catch (error) {
        console.error('Error deleting family member:', error);
      }
    }
  };

  const handleUpdate = async (id: string) => {
    const member = familyMembers.find(m => m.id === id);
    if (!member) return;

    try {
      await apiClient.updateFamilyMember(id, {
        full_name: member.full_name,
        age: member.age,
        gender: member.gender,
        weight: member.weight,
      });
      setEditingId(null);
      fetchFamilyMembers();
    } catch (error) {
      console.error('Error updating family member:', error);
    }
  };

  const handleEdit = (member: FamilyMember, field: string, value: string) => {
    setFamilyMembers(prev => prev.map(m => 
      m.id === member.id 
        ? { ...m, [field]: field === 'age' ? parseInt(value) || 0 : field === 'weight' ? parseFloat(value) || 0 : value }
        : m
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
              <Users className="h-6 w-6 text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Family Management</h1>
              <p className="text-gray-600">Add and manage family members</p>
            </div>
          </div>
          <button
            onClick={() => setShowAddForm(true)}
            className="flex items-center space-x-2 px-4 py-2 bg-sky-500 text-white rounded-lg hover:bg-sky-600 transition-colors"
          >
            <Plus className="h-4 w-4" />
            <span>Add Member</span>
          </button>
        </div>
      </div>

      {/* Add Form */}
      {showAddForm && (
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Add Family Member</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <input
              type="text"
              placeholder="Full Name"
              value={formData.full_name}
              onChange={(e) => setFormData({ ...formData, full_name: e.target.value })}
              className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-sky-500 focus:border-transparent"
            />
            <input
              type="number"
              placeholder="Age"
              value={formData.age}
              onChange={(e) => setFormData({ ...formData, age: e.target.value })}
              className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-sky-500 focus:border-transparent"
            />
            <select
              value={formData.gender}
              onChange={(e) => setFormData({ ...formData, gender: e.target.value as any })}
              className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-sky-500 focus:border-transparent"
            >
              <option value="male">Male</option>
              <option value="female">Female</option>
              <option value="other">Other</option>
            </select>
            <input
              type="number"
              placeholder="Weight (kg)"
              value={formData.weight}
              onChange={(e) => setFormData({ ...formData, weight: e.target.value })}
              className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-sky-500 focus:border-transparent"
            />
          </div>
          <div className="flex space-x-3 mt-4">
            <button
              onClick={handleAdd}
              className="px-4 py-2 bg-sky-500 text-white rounded-lg hover:bg-sky-600 transition-colors"
            >
              Add Member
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

      {/* Family Members */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
        <h2 className="text-xl font-semibold text-gray-900 mb-6">Family Members</h2>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {familyMembers.map((member) => (
            <div key={member.id} className="border border-gray-200 rounded-lg p-4 hover:border-sky-300 transition-colors">
              {editingId === member.id ? (
                <div className="space-y-3">
                  <input
                    type="text"
                    value={member.full_name}
                    onChange={(e) => handleEdit(member, 'full_name', e.target.value)}
                    className="w-full px-2 py-1 border border-gray-300 rounded text-sm"
                  />
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="number"
                      value={member.age}
                      onChange={(e) => handleEdit(member, 'age', e.target.value)}
                      className="px-2 py-1 border border-gray-300 rounded text-sm"
                    />
                    <select
                      value={member.gender}
                      onChange={(e) => handleEdit(member, 'gender', e.target.value)}
                      className="px-2 py-1 border border-gray-300 rounded text-sm"
                    >
                      <option value="male">Male</option>
                      <option value="female">Female</option>
                      <option value="other">Other</option>
                    </select>
                  </div>
                  <div className="flex space-x-2">
                    <button
                      onClick={() => handleUpdate(member.id)}
                      className="flex-1 text-green-600 hover:text-green-800 text-sm"
                    >
                      <Save className="h-4 w-4 mx-auto" />
                    </button>
                    <button
                      onClick={() => setEditingId(null)}
                      className="flex-1 text-gray-600 hover:text-gray-800 text-sm"
                    >
                      <X className="h-4 w-4 mx-auto" />
                    </button>
                  </div>
                </div>
              ) : (
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="font-semibold text-gray-900">{member.full_name}</h3>
                    <div className="flex space-x-1">
                      <button
                        onClick={() => setEditingId(member.id)}
                        className="text-sky-600 hover:text-sky-800"
                      >
                        <Edit className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => handleDelete(member.id)}
                        className="text-red-600 hover:text-red-800"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                  <div className="space-y-1 text-sm text-gray-600">
                    <p>Age: {member.age} years</p>
                    <p>Gender: {member.gender}</p>
                    {member.weight && <p>Weight: {member.weight} kg</p>}
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Test Ranges Reference */}
    </div>
  );
}