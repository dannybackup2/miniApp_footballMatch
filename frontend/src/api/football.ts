// Mock API Client - Uses local mock data instead of real API
// This is for development and demo purposes
import {
  mockTournaments,
  mockTeams,
  mockMatches,
  mockStandings,
  delay,
} from './mockData';

interface RequestOptions {
  method?: 'GET' | 'POST' | 'PUT' | 'DELETE';
  body?: any;
}

// Mock API Call - simulates network request with delay
async function mockApiCall(endpoint: string, options: RequestOptions = {}) {
  const { method = 'GET', body } = options;
  
  // Add realistic delay
  await delay(300);

  // Route to appropriate mock data
  if (method === 'GET') {
    // Tournaments
    if (endpoint === '/api/tournaments') {
      return mockTournaments;
    }
    if (endpoint.startsWith('/api/tournaments/') && endpoint.endsWith('/standings')) {
      const tournamentId = endpoint.split('/')[3];
      return mockStandings.filter((s) => {
        const match = mockMatches.find((m) => m.tournament_id === tournamentId);
        return match ? true : true; // Return all for mock
      });
    }
    if (endpoint.startsWith('/api/tournaments/')) {
      const id = endpoint.split('/')[3];
      return mockTournaments.find((t) => t.id === id);
    }

    // Teams
    if (endpoint === '/api/teams') {
      return mockTeams;
    }
    if (endpoint.startsWith('/api/teams/')) {
      const id = endpoint.split('/')[3];
      return mockTeams.find((t) => t.id === id);
    }

    // Matches
    if (endpoint === '/api/matches') {
      return mockMatches;
    }
    if (endpoint.startsWith('/api/matches/')) {
      const id = endpoint.split('/')[3];
      return mockMatches.find((m) => m.id === id);
    }

    // Standings
    if (endpoint === '/api/standings') {
      return mockStandings;
    }
  }

  // POST, PUT, DELETE - just return success
  if (method === 'POST' || method === 'PUT' || method === 'DELETE') {
    return { success: true, data: body };
  }

  throw new Error(`Endpoint not found: ${endpoint}`);
}

// Tournaments
export const tournamentsAPI = {
  list: () => mockApiCall('/api/tournaments'),
  get: (id: string) => mockApiCall(`/api/tournaments/${id}`),
  create: (data: any) => mockApiCall('/api/tournaments', { method: 'POST', body: data }),
  update: (id: string, data: any) =>
    mockApiCall(`/api/tournaments/${id}`, { method: 'PUT', body: data }),
};

// Teams
export const teamsAPI = {
  list: () => mockApiCall('/api/teams'),
  get: (id: string) => mockApiCall(`/api/teams/${id}`),
  create: (data: any) => mockApiCall('/api/teams', { method: 'POST', body: data }),
  update: (id: string, data: any) =>
    mockApiCall(`/api/teams/${id}`, { method: 'PUT', body: data }),
  getPlayers: (teamId: string) => {
    const team = mockTeams.find((t) => t.id === teamId);
    return Promise.resolve(team?.players || []);
  },
};

// Players
export const playersAPI = {
  create: (data: any) => mockApiCall('/api/players', { method: 'POST', body: data }),
};

// Matches
export const matchesAPI = {
  list: () => mockApiCall('/api/matches'),
  get: (id: string) => mockApiCall(`/api/matches/${id}`),
  create: (data: any) => mockApiCall('/api/matches', { method: 'POST', body: data }),
  update: (id: string, data: any) =>
    mockApiCall(`/api/matches/${id}`, { method: 'PUT', body: data }),
};

// Goals
export const goalsAPI = {
  create: (data: any) => mockApiCall('/api/goals', { method: 'POST', body: data }),
};

// Cards
export const cardsAPI = {
  create: (data: any) => mockApiCall('/api/cards', { method: 'POST', body: data }),
};

// Standings
export const standingsAPI = {
  list: () => mockApiCall('/api/standings'),
  getTournamentStandings: (tournamentId: string) =>
    mockApiCall(`/api/tournaments/${tournamentId}/standings`),
  create: (data: any) => mockApiCall('/api/standings', { method: 'POST', body: data }),
};

// Admin
export const adminAPI = {
  register: (data: any) => mockApiCall('/api/admin/register', { method: 'POST', body: data }),
  login: (data: any) => mockApiCall('/api/admin/login', { method: 'POST', body: data }),
};
