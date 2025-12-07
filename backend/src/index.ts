import { bootstrap } from './db';

interface Env {
  DB: D1Database;
}

// Utility functions
function generateId(): string {
  return Math.random().toString(36).substring(2, 11) + Date.now().toString(36);
}

async function hashPassword(password: string): Promise<string> {
  const encoder = new TextEncoder();
  const data = encoder.encode(password);
  const hashBuffer = await crypto.subtle.digest('SHA-256', data);
  return Array.from(new Uint8Array(hashBuffer))
    .map(b => b.toString(16).padStart(2, '0'))
    .join('');
}

async function verifyPassword(password: string, hash: string): Promise<boolean> {
  const passwordHash = await hashPassword(password);
  return passwordHash === hash;
}

// ✅ CORS headers
function corsHeaders() {
  return {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
  };
}

// ✅ ETag generation
function generateETag(data: string): string {
  let hash = 0;
  for (let i = 0; i < data.length; i++) {
    const char = data.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash;
  }
  return `"${Math.abs(hash).toString(16)}"`;
}

// ✅ Cache control
function getCacheMaxAge(path: string): number {
  if (path.includes('/tournaments') || path.includes('/standings')) return 300; // 5 mins
  if (path.includes('/matches')) return 300;
  if (path.includes('/teams')) return 3600; // 1 hour
  return 3600;
}

// ✅ JSON response with CORS and caching
function json(data: unknown, req?: Request, path?: string, init?: ResponseInit) {
  const dataStr = JSON.stringify(data);
  const eTag = generateETag(dataStr);
  const maxAge = path ? getCacheMaxAge(path) : 3600;
  const cacheControl = `public, max-age=${maxAge}`;

  if (req) {
    const ifNoneMatch = req.headers.get('if-none-match');
    if (ifNoneMatch === eTag) {
      return new Response(null, {
        status: 304,
        headers: {
          'cache-control': cacheControl,
          'etag': eTag,
          ...corsHeaders(),
        },
      });
    }
  }

  return new Response(dataStr, {
    headers: {
      'content-type': 'application/json; charset=utf-8',
      'cache-control': cacheControl,
      'etag': eTag,
      ...corsHeaders(),
      ...(init?.headers || {}),
    },
    status: init?.status || 200,
  });
}

export default {
  async fetch(req: Request, env: Env): Promise<Response> {
    try {
      await bootstrap(env);

      const url = new URL(req.url);
      const path = url.pathname.replace(/\/$/, '');

      if (req.method === 'OPTIONS') {
        return new Response(null, { headers: corsHeaders() });
      }

      // ============ TOURNAMENTS ============

      // GET /api/tournaments
      if (req.method === 'GET' && path === '/api/tournaments') {
        const { results } = await env.DB.prepare('SELECT * FROM tournaments ORDER BY start_date DESC').all();
        return json(results, req, path);
      }

      // GET /api/tournaments/:id
      if (req.method === 'GET' && /^\/api\/tournaments\/[^/]+$/.test(path)) {
        const id = decodeURIComponent(path.split('/')[3]);
        const tournament = await env.DB.prepare('SELECT * FROM tournaments WHERE id = ?').bind(id).first();
        if (!tournament) return json({ error: 'Not Found' }, req, path, { status: 404 });
        return json(tournament, req, path);
      }

      // POST /api/tournaments
      if (req.method === 'POST' && path === '/api/tournaments') {
        const body = await req.json<any>();
        const { name, description, season, start_date, end_date, status } = body;

        if (!name || !season || !start_date) {
          return json({ error: 'Missing required fields' }, req, path, { status: 400 });
        }

        const tournamentId = generateId();
        const now = new Date().toISOString();

        await env.DB.prepare(
          'INSERT INTO tournaments (id, name, description, season, start_date, end_date, status, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)'
        ).bind(tournamentId, name, description || null, season, start_date, end_date || null, status || 'upcoming', now, now).run();

        const tournament = await env.DB.prepare('SELECT * FROM tournaments WHERE id = ?').bind(tournamentId).first();
        return json(tournament, req, path, { status: 201 });
      }

      // ============ TEAMS ============

      // GET /api/teams
      if (req.method === 'GET' && path === '/api/teams') {
        const { results } = await env.DB.prepare('SELECT t.*, u.name as university_name FROM teams t LEFT JOIN universities u ON t.university_id = u.id ORDER BY t.name').all();
        return json(results, req, path);
      }

      // GET /api/teams/:id
      if (req.method === 'GET' && /^\/api\/teams\/[^/]+$/.test(path)) {
        const id = decodeURIComponent(path.split('/')[3]);
        const team = await env.DB.prepare('SELECT t.*, u.name as university_name FROM teams t LEFT JOIN universities u ON t.university_id = u.id WHERE t.id = ?').bind(id).first();
        if (!team) return json({ error: 'Not Found' }, req, path, { status: 404 });
        
        const { results: players } = await env.DB.prepare('SELECT * FROM players WHERE team_id = ? ORDER BY jersey_number').bind(id).all();
        return json({ ...team, players }, req, path);
      }

      // POST /api/teams
      if (req.method === 'POST' && path === '/api/teams') {
        const body = await req.json<any>();
        const { tournament_id, group_id, university_id, name, logo_url } = body;

        if (!tournament_id || !university_id || !name) {
          return json({ error: 'Missing required fields' }, req, path, { status: 400 });
        }

        const teamId = generateId();
        const now = new Date().toISOString();

        await env.DB.prepare(
          'INSERT INTO teams (id, tournament_id, group_id, university_id, name, logo_url, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)'
        ).bind(teamId, tournament_id, group_id || null, university_id, name, logo_url || null, now, now).run();

        const team = await env.DB.prepare('SELECT * FROM teams WHERE id = ?').bind(teamId).first();
        return json(team, req, path, { status: 201 });
      }

      // ============ PLAYERS ============

      // GET /api/teams/:teamId/players
      if (req.method === 'GET' && /^\/api\/teams\/[^/]+\/players$/.test(path)) {
        const teamId = decodeURIComponent(path.split('/')[3]);
        const { results } = await env.DB.prepare('SELECT * FROM players WHERE team_id = ? ORDER BY jersey_number').bind(teamId).all();
        return json(results, req, path);
      }

      // POST /api/players
      if (req.method === 'POST' && path === '/api/players') {
        const body = await req.json<any>();
        const { team_id, name, jersey_number, position, height, weight, date_of_birth } = body;

        if (!team_id || !name) {
          return json({ error: 'Missing required fields' }, req, path, { status: 400 });
        }

        const playerId = generateId();
        const now = new Date().toISOString();

        await env.DB.prepare(
          'INSERT INTO players (id, team_id, name, jersey_number, position, height, weight, date_of_birth, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)'
        ).bind(playerId, team_id, name, jersey_number || null, position || null, height || null, weight || null, date_of_birth || null, now).run();

        const player = await env.DB.prepare('SELECT * FROM players WHERE id = ?').bind(playerId).first();
        return json(player, req, path, { status: 201 });
      }

      // ============ MATCHES ============

      // GET /api/matches
      if (req.method === 'GET' && path === '/api/matches') {
        const { results } = await env.DB.prepare(
          'SELECT m.*, ht.name as home_team_name, at.name as away_team_name FROM matches m LEFT JOIN teams ht ON m.home_team_id = ht.id LEFT JOIN teams at ON m.away_team_id = at.id ORDER BY m.match_date DESC'
        ).all();
        return json(results, req, path);
      }

      // GET /api/matches/:id
      if (req.method === 'GET' && /^\/api\/matches\/[^/]+$/.test(path)) {
        const id = decodeURIComponent(path.split('/')[3]);
        const match = await env.DB.prepare(
          'SELECT m.*, ht.name as home_team_name, at.name as away_team_name FROM matches m LEFT JOIN teams ht ON m.home_team_id = ht.id LEFT JOIN teams at ON m.away_team_id = at.id WHERE m.id = ?'
        ).bind(id).first();
        if (!match) return json({ error: 'Not Found' }, req, path, { status: 404 });
        
        const { results: goals } = await env.DB.prepare('SELECT g.*, p.name as player_name FROM goals g LEFT JOIN players p ON g.player_id = p.id WHERE g.match_id = ? ORDER BY g.minute').bind(id).all();
        const { results: cards } = await env.DB.prepare('SELECT c.*, p.name as player_name FROM cards c LEFT JOIN players p ON c.player_id = p.id WHERE c.match_id = ? ORDER BY c.minute').bind(id).all();
        
        return json({ ...match, goals, cards }, req, path);
      }

      // POST /api/matches
      if (req.method === 'POST' && path === '/api/matches') {
        const body = await req.json<any>();
        const { tournament_id, group_id, home_team_id, away_team_id, match_date, match_time, venue, status } = body;

        if (!tournament_id || !home_team_id || !away_team_id || !match_date) {
          return json({ error: 'Missing required fields' }, req, path, { status: 400 });
        }

        const matchId = generateId();
        const now = new Date().toISOString();

        await env.DB.prepare(
          'INSERT INTO matches (id, tournament_id, group_id, home_team_id, away_team_id, match_date, match_time, venue, status, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)'
        ).bind(matchId, tournament_id, group_id || null, home_team_id, away_team_id, match_date, match_time || null, venue || null, status || 'scheduled', now, now).run();

        const match = await env.DB.prepare('SELECT * FROM matches WHERE id = ?').bind(matchId).first();
        return json(match, req, path, { status: 201 });
      }

      // PUT /api/matches/:id
      if (req.method === 'PUT' && /^\/api\/matches\/[^/]+$/.test(path)) {
        const id = decodeURIComponent(path.split('/')[3]);
        const body = await req.json<any>();
        const { home_score, away_score, status } = body;

        const now = new Date().toISOString();
        const updates = [];
        const bindings: any[] = [];

        if (home_score !== undefined) {
          updates.push('home_score = ?');
          bindings.push(home_score);
        }
        if (away_score !== undefined) {
          updates.push('away_score = ?');
          bindings.push(away_score);
        }
        if (status) {
          updates.push('status = ?');
          bindings.push(status);
        }
        updates.push('updated_at = ?');
        bindings.push(now);
        bindings.push(id);

        if (updates.length > 1) {
          await env.DB.prepare(`UPDATE matches SET ${updates.join(', ')} WHERE id = ?`).bind(...bindings).run();
        }

        const match = await env.DB.prepare('SELECT * FROM matches WHERE id = ?').bind(id).first();
        return json(match, req, path);
      }

      // ============ GOALS ============

      // POST /api/goals
      if (req.method === 'POST' && path === '/api/goals') {
        const body = await req.json<any>();
        const { match_id, player_id, team_id, minute, is_own_goal } = body;

        if (!match_id || !player_id || !team_id || minute === undefined) {
          return json({ error: 'Missing required fields' }, req, path, { status: 400 });
        }

        const goalId = generateId();
        const now = new Date().toISOString();

        await env.DB.prepare(
          'INSERT INTO goals (id, match_id, player_id, team_id, minute, is_own_goal, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)'
        ).bind(goalId, match_id, player_id, team_id, minute, is_own_goal ? 1 : 0, now).run();

        const goal = await env.DB.prepare('SELECT * FROM goals WHERE id = ?').bind(goalId).first();
        return json(goal, req, path, { status: 201 });
      }

      // ============ CARDS ============

      // POST /api/cards
      if (req.method === 'POST' && path === '/api/cards') {
        const body = await req.json<any>();
        const { match_id, player_id, team_id, card_type, minute, reason } = body;

        if (!match_id || !player_id || !team_id || !card_type || minute === undefined) {
          return json({ error: 'Missing required fields' }, req, path, { status: 400 });
        }

        const cardId = generateId();
        const now = new Date().toISOString();

        await env.DB.prepare(
          'INSERT INTO cards (id, match_id, player_id, team_id, card_type, minute, reason, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)'
        ).bind(cardId, match_id, player_id, team_id, card_type, minute, reason || null, now).run();

        const card = await env.DB.prepare('SELECT * FROM cards WHERE id = ?').bind(cardId).first();
        return json(card, req, path, { status: 201 });
      }

      // ============ STANDINGS ============

      // GET /api/standings
      if (req.method === 'GET' && path === '/api/standings') {
        const { results } = await env.DB.prepare(
          'SELECT s.*, t.name as team_name FROM standings s LEFT JOIN teams t ON s.team_id = t.id ORDER BY s.tournament_id, s.group_id, s.points DESC, s.goals_for DESC'
        ).all();
        return json(results, req, path);
      }

      // GET /api/tournaments/:id/standings
      if (req.method === 'GET' && /^\/api\/tournaments\/[^/]+\/standings$/.test(path)) {
        const tournamentId = decodeURIComponent(path.split('/')[3]);
        const { results } = await env.DB.prepare(
          'SELECT s.*, t.name as team_name FROM standings s LEFT JOIN teams t ON s.team_id = t.id WHERE s.tournament_id = ? ORDER BY s.group_id, s.points DESC, s.goals_for DESC'
        ).bind(tournamentId).all();
        return json(results, req, path);
      }

      // POST /api/standings
      if (req.method === 'POST' && path === '/api/standings') {
        const body = await req.json<any>();
        const { tournament_id, group_id, team_id } = body;

        if (!tournament_id || !team_id) {
          return json({ error: 'Missing required fields' }, req, path, { status: 400 });
        }

        const standingId = generateId();
        const now = new Date().toISOString();

        await env.DB.prepare(
          'INSERT INTO standings (id, tournament_id, group_id, team_id, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?)'
        ).bind(standingId, tournament_id, group_id || null, team_id, now, now).run();

        const standing = await env.DB.prepare('SELECT * FROM standings WHERE id = ?').bind(standingId).first();
        return json(standing, req, path, { status: 201 });
      }

      // ============ ADMIN AUTHENTICATION ============

      // POST /api/admin/register
      if (req.method === 'POST' && path === '/api/admin/register') {
        const body = await req.json<any>();
        const { username, email, password, role } = body;

        if (!username || !email || !password) {
          return json({ error: 'Missing required fields' }, req, path, { status: 400 });
        }

        const existing = await env.DB.prepare('SELECT id FROM admin_users WHERE email = ? OR username = ?').bind(email, username).first();
        if (existing) {
          return json({ error: 'Admin user already exists' }, req, path, { status: 409 });
        }

        const adminId = generateId();
        const passwordHash = await hashPassword(password);
        const now = new Date().toISOString();

        await env.DB.prepare(
          'INSERT INTO admin_users (id, username, email, password_hash, role, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?)'
        ).bind(adminId, username, email, passwordHash, role || 'admin', now, now).run();

        return json({ success: true, message: 'Admin user created', adminId }, req, path, { status: 201 });
      }

      // POST /api/admin/login
      if (req.method === 'POST' && path === '/api/admin/login') {
        const body = await req.json<any>();
        const { email, password } = body;

        if (!email || !password) {
          return json({ error: 'Missing required fields' }, req, path, { status: 400 });
        }

        const admin = await env.DB.prepare('SELECT * FROM admin_users WHERE email = ?').bind(email).first<any>();
        if (!admin) {
          return json({ error: 'Admin not found' }, req, path, { status: 404 });
        }

        const passwordValid = await verifyPassword(password, admin.password_hash);
        if (!passwordValid) {
          return json({ error: 'Invalid password' }, req, path, { status: 401 });
        }

        return json({
          success: true,
          admin: {
            id: admin.id,
            username: admin.username,
            email: admin.email,
            role: admin.role,
          },
        }, req, path);
      }

      // ============ 404 ============
      return json({ error: 'Not Found' }, req, path, { status: 404 });

    } catch (e: any) {
      console.error('Error:', e);
      return json({ error: 'Internal Server Error', message: String(e?.message || e) }, req, path, { status: 500 });
    }
  },
};
