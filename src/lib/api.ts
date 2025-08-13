// API configuration for PostgreSQL backend
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001/api';

// API client with error handling
class ApiClient {
  private baseURL: string;

  constructor(baseURL: string) {
    this.baseURL = baseURL;
  }

  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<T> {
    const url = `${this.baseURL}${endpoint}`;
    const token = localStorage.getItem('auth_token');

    const config: RequestInit = {
      headers: {
        'Content-Type': 'application/json',
        ...(token && { Authorization: `Bearer ${token}` }),
        ...options.headers,
      },
      ...options,
    };

    try {
      const response = await fetch(url, config);
      
      if (!response.ok) {
        const error = await response.json().catch(() => ({ message: 'Network error' }));
        throw new Error(error.message || `HTTP ${response.status}`);
      }

      return await response.json();
    } catch (error) {
      console.error('API request failed:', error);
      throw error;
    }
  }

  // Auth methods
  async signIn(email: string, password: string) {
    return this.request<{ user: any; token: string }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
  }

  async signUp(email: string, password: string, fullName: string, contactNumber: string) {
    return this.request<{ user: any; token: string }>('/auth/register', {
      method: 'POST',
      body: JSON.stringify({ email, password, full_name: fullName, contact_number: contactNumber }),
    });
  }

  async getCurrentUser() {
    return this.request<any>('/auth/me');
  }

  // Users
  async getUsers() {
    return this.request<any[]>('/users');
  }

  async getUserStats() {
    return this.request<any>('/users/stats');
  }

  // Family members
  async getFamilyMembers() {
    return this.request<any[]>('/family-members');
  }

  async createFamilyMember(data: any) {
    return this.request<any>('/family-members', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async updateFamilyMember(id: string, data: any) {
    return this.request<any>(`/family-members/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  async deleteFamilyMember(id: string) {
    return this.request<void>(`/family-members/${id}`, {
      method: 'DELETE',
    });
  }

  // Test ranges
  async getTestRanges() {
    return this.request<any[]>('/test-ranges');
  }

  async createTestRange(data: any) {
    return this.request<any>('/test-ranges', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async updateTestRange(id: string, data: any) {
    return this.request<any>(`/test-ranges/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  // Health readings
  async getBloodPressureReadings(userId?: string) {
    const endpoint = userId ? `/blood-pressure?user_id=${userId}` : '/blood-pressure';
    return this.request<any[]>(endpoint);
  }

  async createBloodPressureReading(data: any) {
    return this.request<any>('/blood-pressure', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async createBloodPressureReadingByAdmin(data: any) {
    return this.request<any>('/admin/blood-pressure', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async getBloodSugarReadings(userId?: string) {
    const endpoint = userId ? `/blood-sugar?user_id=${userId}` : '/blood-sugar';
    return this.request<any[]>(endpoint);
  }

  async createBloodSugarReading(data: any) {
    return this.request<any>('/blood-sugar', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async createBloodSugarReadingByAdmin(data: any) {
    return this.request<any>('/admin/blood-sugar', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async getTemperatureReadings(userId?: string) {
    const endpoint = userId ? `/temperature?user_id=${userId}` : '/temperature';
    return this.request<any[]>(endpoint);
  }

  async createTemperatureReading(data: any) {
    return this.request<any>('/temperature', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async createTemperatureReadingByAdmin(data: any) {
    return this.request<any>('/admin/temperature', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  // Patient lookup
  async findPatientById(patientId: string) {
    try {
      return await this.request<any>(`/users/patients/${patientId}`);
    } catch (error) {
      // If API fails, try to find in local demo data
      console.log('API lookup failed, checking demo data for:', patientId);
      throw error; // Let the calling component handle fallback
    }
  }
}

export const apiClient = new ApiClient(API_BASE_URL);