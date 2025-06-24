// Types for auth API
export interface User {
  id: string;
  email: string;
  created_at: string;
}

export interface Session {
  access_token: string;
  user: User;
}

export interface AuthResponse {
  data: {
    user: User | null;
    session: Session | null;
  };
  error: Error | null;
}

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001/api';

// Auth API client
class APIAuth {
  private currentUser: User | null = null;
  private currentSession: Session | null = null;

  constructor() {
    // Try to restore session from localStorage
    const savedSession = localStorage.getItem('WorkCircle_session');
    const savedToken = localStorage.getItem('WorkCircle_token');
    if (savedSession && savedToken) {
      try {
        const session = JSON.parse(savedSession);
        this.currentUser = session.user;
        this.currentSession = session;
      } catch {
        localStorage.removeItem('WorkCircle_session');
        localStorage.removeItem('WorkCircle_token');
      }
    }
  }

  private saveSession(session: Session | null) {
    if (session) {
      localStorage.setItem('WorkCircle_session', JSON.stringify(session));
      localStorage.setItem('WorkCircle_token', session.access_token);
    } else {
      localStorage.removeItem('WorkCircle_session');
      localStorage.removeItem('WorkCircle_token');
    }
  }

  private async apiCall(endpoint: string, options: RequestInit = {}): Promise<any> {
    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      headers: {
        'Content-Type': 'application/json',
        ...options.headers
      },
      ...options
    });

    if (!response.ok) {
      const error = await response.json().catch(() => ({ error: 'Request failed' }));
      throw new Error(error.error || 'Request failed');
    }

    return response.json();
  }

  async signUp(credentials: { email: string; password: string; options?: any }): Promise<AuthResponse> {
    try {
      const { email, password } = credentials;
      
      const response = await this.apiCall('/auth/signup', {
        method: 'POST',
        body: JSON.stringify({ email, password })
      });
      
      this.currentUser = response.data.user;
      this.currentSession = response.data.session;
      this.saveSession(response.data.session);
      
      return response;
    } catch (error) {
      return { data: { user: null, session: null }, error: error as Error };
    }
  }

  async signInWithPassword(credentials: { email: string; password: string }): Promise<AuthResponse> {
    try {
      const { email, password } = credentials;
      
      const response = await this.apiCall('/auth/signin', {
        method: 'POST',
        body: JSON.stringify({ email, password })
      });
      
      this.currentUser = response.data.user;
      this.currentSession = response.data.session;
      this.saveSession(response.data.session);
      
      return response;
    } catch (error) {
      return { data: { user: null, session: null }, error: error as Error };
    }
  }

  async signOut(): Promise<{ error: Error | null }> {
    try {
      await this.apiCall('/auth/signout', { method: 'POST' });
    } catch (error) {
      // Ignore API errors for signout
    }
    
    this.currentUser = null;
    this.currentSession = null;
    this.saveSession(null);
    return { error: null };
  }

  async getUser(): Promise<{ data: { user: User | null }, error: Error | null }> {
    if (this.currentUser) {
      return { data: { user: this.currentUser }, error: null };
    }

    try {
      const token = localStorage.getItem('WorkCircle_token');
      if (!token) {
        return { data: { user: null }, error: null };
      }

      const response = await this.apiCall('/auth/user', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      this.currentUser = response.data.user;
      return response;
    } catch (error) {
      return { data: { user: null }, error: null };
    }
  }

  async getSession(): Promise<{ data: { session: Session | null }, error: Error | null }> {
    return { data: { session: this.currentSession }, error: null };
  }

  onAuthStateChange(_callback: (event: string, session: Session | null) => void) {
    // Simple implementation - in a real app you'd want proper event handling
    return { data: { subscription: { unsubscribe: () => {} } } };
  }
}

export const auth = new APIAuth();