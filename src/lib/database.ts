// API client for backend database operations
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001/api';

class APIDatabase {
  private getAuthHeaders(): HeadersInit {
    const token = localStorage.getItem('WorkCircle_token');
    return {
      'Content-Type': 'application/json',
      ...(token && { 'Authorization': `Bearer ${token}` })
    };
  }

  private async apiCall(endpoint: string, options: RequestInit = {}): Promise<any> {
    const url = `${API_BASE_URL}${endpoint}`;
    const response = await fetch(url, {
      ...options,
      headers: {
        ...this.getAuthHeaders(),
        ...options.headers
      }
    });

    if (!response.ok) {
      const error = await response.json().catch(() => ({ error: 'Request failed' }));
      throw new Error(error.error || 'Request failed');
    }

    return response.json();
  }

  private generateId(): string {
    return crypto.randomUUID();
  }

  async initDatabase() {
    // No initialization needed for API client
    console.log('API database client initialized successfully');
  }

  // Users collection operations (handled by auth API)
  async insertUser(user: { email: string; password_hash: string }): Promise<string> {
    // This will be handled by the auth API signup endpoint
    throw new Error('Use auth API for user operations');
  }

  async getUserByEmail(email: string): Promise<any> {
    // This will be handled by the auth API
    throw new Error('Use auth API for user operations');
  }

  // Generic collection operations
  async select(collectionName: string, conditions: any = {}, options: any = {}): Promise<any[]> {
    let endpoint = '';
    let queryParams = new URLSearchParams();

    // Map collection names to API endpoints
    switch (collectionName) {
      case 'profiles':
        endpoint = '/profiles';
        if (conditions.user_id) {
          endpoint = `/profiles/user/${conditions.user_id}`;
          const result = await this.apiCall(endpoint);
          return options.single ? result.data : [result.data].filter(Boolean);
        }
        break;
      case 'job_circles':
        endpoint = '/job-circles';
        if (conditions.contractor_id) queryParams.set('contractor_id', conditions.contractor_id);
        if (conditions.status) queryParams.set('status', conditions.status);
        break;
      case 'job_applications':
        endpoint = '/job-applications';
        if (conditions.laborer_id) queryParams.set('laborer_id', conditions.laborer_id);
        if (conditions.job_circle_id) queryParams.set('job_circle_id', conditions.job_circle_id);
        break;
      default:
        throw new Error(`Collection ${collectionName} not supported`);
    }

    const url = queryParams.toString() ? `${endpoint}?${queryParams}` : endpoint;
    const result = await this.apiCall(url);
    
    if (options.single) {
      return Array.isArray(result.data) ? result.data[0] || null : result.data;
    }

    return Array.isArray(result.data) ? result.data : [result.data].filter(Boolean);
  }

  async insert(collectionName: string, items: any[]): Promise<any[]> {
    let endpoint = '';

    // Map collection names to API endpoints
    switch (collectionName) {
      case 'profiles':
        endpoint = '/profiles';
        break;
      case 'job_circles':
        endpoint = '/job-circles';
        break;
      case 'job_applications':
        endpoint = '/job-applications';
        break;
      default:
        throw new Error(`Collection ${collectionName} not supported`);
    }

    const results = [];
    for (const item of items) {
      const result = await this.apiCall(endpoint, {
        method: 'POST',
        body: JSON.stringify(item)
      });
      results.push(result.data);
    }
    
    return results;
  }

  async update(collectionName: string, updates: any, conditions: any): Promise<boolean> {
    let endpoint = '';
    let id = '';

    // Extract ID from conditions
    if (Array.isArray(conditions)) {
      const idCondition = conditions.find(c => c.column === 'id');
      if (!idCondition) throw new Error('ID required for update');
      id = idCondition.value;
    } else if (conditions.id) {
      id = conditions.id;
    } else {
      throw new Error('ID required for update');
    }

    // Map collection names to API endpoints
    switch (collectionName) {
      case 'profiles':
        endpoint = `/profiles/${id}`;
        break;
      case 'job_circles':
        endpoint = `/job-circles/${id}`;
        break;
      case 'job_applications':
        endpoint = `/job-applications/${id}`;
        break;
      default:
        throw new Error(`Collection ${collectionName} not supported`);
    }

    try {
      await this.apiCall(endpoint, {
        method: 'PUT',
        body: JSON.stringify(updates)
      });
      return true;
    } catch (error) {
      console.error('Update error:', error);
      return false;
    }
  }

  // Complex queries for job applications with joins
  async getJobApplicationsWithJobs(userId: string): Promise<any[]> {
    const result = await this.apiCall(`/job-applications?laborer_id=${userId}&include_job_circle=true`);
    return Array.isArray(result.data) ? result.data : [];
  }

  async getJobApplicationsForJob(jobId: string): Promise<any[]> {
    const result = await this.apiCall(`/job-applications?job_circle_id=${jobId}&include_laborer=true`);
    return Array.isArray(result.data) ? result.data : [];
  }
}

// Create singleton instance
const db = new APIDatabase();

// Helper function to generate UUIDs
export function generateId(): string {
  return crypto.randomUUID();
}

export default db;