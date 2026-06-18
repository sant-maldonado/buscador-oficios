const API_URL = 'http://localhost:3001/api';

class ApiClient {
  private token: string | null = null;

  constructor() {
    this.token = localStorage.getItem('token');
  }

  setToken(token: string | null) {
    this.token = token;
    if (token) localStorage.setItem('token', token);
    else localStorage.removeItem('token');
  }

  private async request(path: string, options: RequestInit = {}) {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      ...((options.headers as Record<string, string>) || {}),
    };
    if (this.token) headers['Authorization'] = `Bearer ${this.token}`;

    const res = await fetch(`${API_URL}${path}`, { ...options, headers });
    const data = await res.json();
    if (!res.ok) throw { status: res.status, ...data };
    return data;
  }

  // Auth
  registerProfessional(data: any) {
    return this.request('/auth/register/professional', { method: 'POST', body: JSON.stringify(data) });
  }
  registerClient(data: any) {
    return this.request('/auth/register/client', { method: 'POST', body: JSON.stringify(data) });
  }
  login(email: string, password: string, type: string) {
    return this.request('/auth/login', { method: 'POST', body: JSON.stringify({ email, password, type }) });
  }
  getMe() {
    return this.request('/auth/me');
  }

  // Professionals
  getProfessionals(params?: Record<string, string>) {
    const qs = params ? '?' + new URLSearchParams(params).toString() : '';
    return this.request(`/professionals${qs}`);
  }
  getProfessional(id: number) {
    return this.request(`/professionals/${id}`);
  }
  updateProfile(data: any) {
    return this.request('/professionals/profile', { method: 'PUT', body: JSON.stringify(data) });
  }
  getTrades() {
    return this.request('/professionals/meta/trades');
  }

  // Reviews
  createReview(data: { professionalId: number; rating: number; comment?: string }) {
    return this.request('/reviews', { method: 'POST', body: JSON.stringify(data) });
  }

  // Jobs
  createJob(data: { professionalId: number; description: string; amount?: number }) {
    return this.request('/jobs', { method: 'POST', body: JSON.stringify(data) });
  }
  getJobs() {
    return this.request('/jobs');
  }
  updateJobStatus(id: number, status: string, amount?: number) {
    return this.request(`/jobs/${id}/status`, { method: 'PATCH', body: JSON.stringify({ status, amount }) });
  }
}

export const api = new ApiClient();
