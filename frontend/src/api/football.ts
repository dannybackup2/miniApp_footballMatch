// Configuration
const API_BASE_URL = 'https://lingodeutsch-worker.takeanything.workers.dev';

interface RequestOptions {
  method?: 'GET' | 'POST' | 'PUT' | 'DELETE';
  body?: any;
}

async function apiCall(endpoint: string, options: RequestOptions = {}) {
  const { method = 'GET', body } = options;
  const headers: HeadersInit = {
    'Content-Type': 'application/json',
  };

  const fetchOptions: RequestInit = {
    method,
    headers,
  };

  if (body && (method === 'POST' || method === 'PUT')) {
    fetchOptions.body = JSON.stringify(body);
  }

  const response = await fetch(`${API_BASE_URL}${endpoint}`, fetchOptions);
  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.error || 'API request failed');
  }

  return data;
}

// Tournaments
export const tournamentsAPI = {
  list: () => apiCall('/api/tournaments'),
  get: (id: string) => apiCall(`/api/tournaments/${id}`),
  create: (data: any) => apiCall('/api/tournaments', { method: 'POST', body: data }),
  update: (id: string, data: any) => apiCall(`/api/tournaments/${id}`, { method: 'PUT', body: data }),
};

// Teams
export const teamsAPI = {
  list: () => apiCall('/api/teams'),
  get: (id: string) => apiCall(`/api/teams/${id}`),
  create: (data: any) => apiCall('/api/teams', { method: 'POST', body: data }),
  update: (id: string, data: any) => apiCall(`/api/teams/${id}`, { method: 'PUT', body: data }),
  getPlayers: (teamId: string) => apiCall(`/api/teams/${teamId}/players`),
};

// Players
export const playersAPI = {
  create: (data: any) => apiCall('/api/players', { method: 'POST', body: data }),
};

// Matches
export const matchesAPI = {
  list: () => apiCall('/api/matches'),
  get: (id: string) => apiCall(`/api/matches/${id}`),
  create: (data: any) => apiCall('/api/matches', { method: 'POST', body: data }),
  update: (id: string, data: any) => apiCall(`/api/matches/${id}`, { method: 'PUT', body: data }),
};

// Goals
export const goalsAPI = {
  create: (data: any) => apiCall('/api/goals', { method: 'POST', body: data }),
};

// Cards
export const cardsAPI = {
  create: (data: any) => apiCall('/api/cards', { method: 'POST', body: data }),
};

// Standings
export const standingsAPI = {
  list: () => apiCall('/api/standings'),
  getTournamentStandings: (tournamentId: string) => apiCall(`/api/tournaments/${tournamentId}/standings`),
  create: (data: any) => apiCall('/api/standings', { method: 'POST', body: data }),
};

// Admin
export const adminAPI = {
  register: (data: any) => apiCall('/api/admin/register', { method: 'POST', body: data }),
  login: (data: any) => apiCall('/api/admin/login', { method: 'POST', body: data }),
};
