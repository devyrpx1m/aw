'use strict';

const http = require('http');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const PORT = Number(process.env.PORT || 3000);
const HOST = process.env.HOST || '0.0.0.0';
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'ashenwings';
const SESSION_SECRET = process.env.SESSION_SECRET || crypto.createHash('sha256').update(`aw-v2-${ADMIN_PASSWORD}`).digest('hex');

const IS_VERCEL = Boolean(process.env.VERCEL);
const PUBLIC_DIR = path.join(__dirname, 'public');
const DATA_DIR = IS_VERCEL ? '/tmp' : path.join(__dirname, 'data');
const STATE_FILE = path.join(DATA_DIR, IS_VERCEL ? 'aw-v2-state.json' : 'state.json');

try {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
} catch (_) {}

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.ico': 'image/x-icon'
};

function createDefaultPlayers(side) {
  if (side === 'blue') {
    return [
      { id: 'b1', role: 'EXP', ign: 'Kaze', hero: 'Arlott', level: 12, k: 3, d: 1, a: 6, gold: 8420, spell: 'Flicker', items: ['Tough Boots', 'War Axe', 'Dominance Ice', 'Athena\'s Shield', 'Immortality', ''] },
      { id: 'b2', role: 'JUNGLE', ign: 'Raiden', hero: 'Ling', level: 14, k: 7, d: 1, a: 4, gold: 10950, spell: 'Ice Retribution', items: ['Rapid Boots', 'Berserker\'s Fury', 'Endless Battle', 'Malefic Roar', 'Blade of Despair', ''] },
      { id: 'b3', role: 'MID', ign: 'Sora', hero: 'Valentina', level: 12, k: 2, d: 2, a: 9, gold: 7980, spell: 'Flicker', items: ['Magic Shoes', 'Enchanted Talisman', 'Glowing Wand', 'Winter Crown', 'Divine Glaive', ''] },
      { id: 'b4', role: 'GOLD', ign: 'Vex', hero: 'Harith', level: 13, k: 5, d: 1, a: 5, gold: 10440, spell: 'Purify', items: ['Tough Boots', 'Starlium Scythe', 'Feather of Heaven', 'Holy Crystal', 'Concentrated Energy', ''] },
      { id: 'b5', role: 'ROAM', ign: 'Aegis', hero: 'Tigreal', level: 10, k: 0, d: 3, a: 12, gold: 5610, spell: 'Flicker', items: ['Tough Boots (Conceal)', 'Dominance Ice', 'Athena\'s Shield', 'Antique Cuirass', '', ''] }
    ];
  }
  return [
    { id: 'r1', role: 'EXP', ign: 'Draco', hero: 'Yu Zhong', level: 12, k: 2, d: 3, a: 4, gold: 7890, spell: 'Petrify', items: ['Tough Boots', 'War Axe', 'Hunter Strike', 'Oracle', 'Dominance Ice', ''] },
    { id: 'r2', role: 'JUNGLE', ign: 'Nyx', hero: 'Hayabusa', level: 13, k: 4, d: 3, a: 2, gold: 9640, spell: 'Flame Retribution', items: ['Swift Boots', 'Hunter Strike', 'Sky Piercer', 'Malefic Roar', 'Rose Gold Meteor', ''] },
    { id: 'r3', role: 'MID', ign: 'Lyra', hero: 'Zhuxin', level: 12, k: 1, d: 3, a: 5, gold: 7420, spell: 'Flicker', items: ['Demon Shoes', 'Clock of Destiny', 'Glowing Wand', 'Winter Crown', '', ''] },
    { id: 'r4', role: 'GOLD', ign: 'Kuro', hero: 'Claude', level: 13, k: 1, d: 4, a: 4, gold: 9380, spell: 'Sprint', items: ['Tough Boots', 'Demon Hunter Sword', 'Golden Staff', 'Corrosion Scythe', 'Wind of Nature', ''] },
    { id: 'r5', role: 'ROAM', ign: 'Valkyrie', hero: 'Mathilda', level: 10, k: 0, d: 4, a: 7, gold: 5210, spell: 'Flicker', items: ['Magic Shoes (Favor)', 'Flask of the Oasis', 'Dominance Ice', 'Athena\'s Shield', '', ''] }
  ];
}

function createDefaultState() {
  return {
    tournament: {
      name: 'ASHEN WINGS INVITATIONAL S2',
      stage: 'GRAND FINALS • GAME 3',
      bestOf: 5,
      gameNumber: 3,
      patch: 'MLBB S35'
    },
    clock: {
      seconds: 642,
      running: false
    },
    turtle: {
      countdown: 0,
      running: false,
      active: false,
      maxKills: 3
    },
    lord: {
      countdown: 78,
      running: false,
      active: false,
      tier: 'Enhanced',
      marching: false,
      marchingSide: 'none'
    },
    goldMode: 'auto', // 'auto' sums players, 'manual' uses manualGold
    teams: {
      blue: {
        name: 'ASHEN WINGS',
        tag: 'AW',
        color: '#2b8cff',
        seriesScore: 2,
        kills: 17,
        turrets: 5,
        turtles: 2,
        lords: 0,
        manualGold: 43400,
        bans: ['Fanny', 'Chip', 'Suyou', 'Aurora', 'Roger'],
        players: createDefaultPlayers('blue')
      },
      red: {
        name: 'CRIMSON VANGUARD',
        tag: 'CRV',
        color: '#e84057',
        seriesScore: 1,
        kills: 8,
        turrets: 2,
        turtles: 1,
        lords: 0,
        manualGold: 39540,
        bans: ['Joy', 'Nolan', 'Luo Yi', 'Moskov', 'Angela'],
        players: createDefaultPlayers('red')
      }
    },
    banner: {
      id: 0,
      visible: false,
      type: 'TURTLE',
      title: 'TURTLE SLAIN',
      subtitle: 'ASHEN WINGS SECURED OBJECTIVE',
      side: 'blue',
      expiresAt: 0
    },
    overlayConfig: {
      showGoldDiff: true,
      showObjectiveTimers: true,
      showBuildStrip: true,
      showSeriesPips: true,
      showBans: false,
      buildStripSide: 'both',
      position: 'top',
      scale: 100,
      transparentBg: true
    },
    uiProfile: {
      preset: 'ashen-gold',
      accentGold: '#e3b341',
      blueColor: '#2b8cff',
      redColor: '#e84057',
      surfaceBg: '#0b0b0e',
      cornerStyle: 'chamfered',
      density: 'balanced',
      fontScale: 100,
      glassOpacity: 92,
      moduleOrder: ['preview', 'objectives', 'scoreboard', 'builds', 'triggers', 'admin'],
      hiddenModules: []
    },
    invites: [
      {
        code: 'AW-HELPER-01',
        role: 'operator',
        label: 'Default Broadcast Helper',
        createdBy: 'System',
        createdAt: Date.now(),
        uses: 0,
        maxUses: 25
      }
    ],
    auditLog: [
      {
        id: 1,
        ts: Date.now(),
        actor: 'System',
        role: 'primary',
        action: 'Initialized Ashen Wings Studio v2 MLBB Control Hub'
      }
    ]
  };
}

let state = loadState();
const historyStack = [];
const sseClients = new Set();
const connectedOperators = new Map();

function loadState() {
  try {
    if (fs.existsSync(STATE_FILE)) {
      const raw = fs.readFileSync(STATE_FILE, 'utf8');
      const parsed = JSON.parse(raw);
      return deepMerge(createDefaultState(), parsed);
    }
  } catch (err) {
    console.error('Failed to load saved state, using defaults:', err.message);
  }
  return createDefaultState();
}

function saveState() {
  try {
    fs.writeFileSync(STATE_FILE, JSON.stringify(state, null, 2), 'utf8');
  } catch (err) {
    console.error('Failed to persist state:', err.message);
  }
}

function deepMerge(target, source) {
  if (!source || typeof source !== 'object' || Array.isArray(source)) return source !== undefined ? source : target;
  const out = { ...target };
  for (const key of Object.keys(source)) {
    if (source[key] && typeof source[key] === 'object' && !Array.isArray(source[key]) && target[key] && typeof target[key] === 'object' && !Array.isArray(target[key])) {
      out[key] = deepMerge(target[key], source[key]);
    } else {
      out[key] = source[key];
    }
  }
  return out;
}

function computeTeamGold(side) {
  if (state.goldMode === 'manual') {
    return Number(state.teams[side].manualGold) || 0;
  }
  return state.teams[side].players.reduce((sum, p) => sum + (Number(p.gold) || 0), 0);
}

function buildPublicSnapshot() {
  const blueGold = computeTeamGold('blue');
  const redGold = computeTeamGold('red');
  return {
    ...state,
    computed: {
      blueGold,
      redGold,
      goldDiff: blueGold - redGold
    },
    operators: Array.from(connectedOperators.values())
  };
}

function broadcastEvent(eventName, payload) {
  const data = `event: ${eventName}\ndata: ${JSON.stringify(payload)}\n\n`;
  for (const client of sseClients) {
    try {
      client.res.write(data);
    } catch (_) {
      sseClients.delete(client);
    }
  }
}

function pushAudit(actor, role, action) {
  state.auditLog.unshift({
    id: Date.now() + Math.floor(Math.random() * 1000),
    ts: Date.now(),
    actor: actor || 'Operator',
    role: role || 'operator',
    action
  });
  if (state.auditLog.length > 40) {
    state.auditLog.length = 40;
  }
}

function pushHistory() {
  const snapshot = JSON.stringify({
    tournament: state.tournament,
    clock: state.clock,
    turtle: state.turtle,
    lord: state.lord,
    goldMode: state.goldMode,
    teams: state.teams
  });
  historyStack.push(snapshot);
  if (historyStack.length > 25) historyStack.shift();
}

// Tick timers every second when running as standalone server
function startTimers() {
  setInterval(() => {
    let changed = false;
    if (state.clock.running) {
      state.clock.seconds += 1;
      // Automatically track Lord tier milestones
      if (state.clock.seconds >= 1080 && state.lord.tier !== 'Evolved') {
        state.lord.tier = 'Evolved';
      } else if (state.clock.seconds >= 720 && state.clock.seconds < 1080 && state.lord.tier === 'Normal') {
        state.lord.tier = 'Enhanced';
      }
      changed = true;
    }
    if (state.turtle.running && state.turtle.countdown > 0) {
      state.turtle.countdown -= 1;
      if (state.turtle.countdown === 0) {
        state.turtle.running = false;
        state.turtle.active = true;
      }
      changed = true;
    }
    if (state.lord.running && state.lord.countdown > 0) {
      state.lord.countdown -= 1;
      if (state.lord.countdown === 0) {
        state.lord.running = false;
        state.lord.active = true;
      }
      changed = true;
    }
    if (state.banner.visible && state.banner.expiresAt > 0 && Date.now() >= state.banner.expiresAt) {
      state.banner.visible = false;
      changed = true;
    }
    if (changed) {
      broadcastEvent('state', buildPublicSnapshot());
    }
  }, 1000);
}

// Cookie & token helpers
function signToken(payload) {
  const encoded = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const sig = crypto.createHmac('sha256', SESSION_SECRET).update(encoded).digest('base64url');
  return `${encoded}.${sig}`;
}

function verifyToken(token) {
  if (!token || typeof token !== 'string' || !token.includes('.')) return null;
  const [encoded, sig] = token.split('.');
  const expected = crypto.createHmac('sha256', SESSION_SECRET).update(encoded).digest('base64url');
  const sigBuf = Buffer.from(sig);
  const expBuf = Buffer.from(expected);
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) return null;
  try {
    const payload = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8'));
    if (payload.exp && Date.now() > payload.exp) return null;
    return payload;
  } catch {
    return null;
  }
}

function parseCookies(req) {
  const header = req.headers.cookie || '';
  const map = {};
  for (const part of header.split(';')) {
    const idx = part.indexOf('=');
    if (idx === -1) continue;
    const k = part.slice(0, idx).trim();
    const v = part.slice(idx + 1).trim();
    map[k] = decodeURIComponent(v);
  }
  return map;
}

function getSession(req) {
  const cookies = parseCookies(req);
  if (cookies.aw_session) {
    const verified = verifyToken(cookies.aw_session);
    if (verified) return verified;
  }
  return { name: 'Lead Admin', role: 'primary', permissions: ['all'] };
}

function setSessionCookie(res, payload) {
  const token = signToken({
    ...payload,
    exp: Date.now() + 1000 * 60 * 60 * 24 * 7
  });
  res.setHeader('Set-Cookie', `aw_session=${encodeURIComponent(token)}; Path=/; HttpOnly; SameSite=Lax; Max-Age=604800`);
}

function clearSessionCookie(res) {
  res.setHeader('Set-Cookie', 'aw_session=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0');
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let size = 0;
    req.on('data', (chunk) => {
      size += chunk.length;
      if (size > 1024 * 1024) {
        reject(new Error('Payload too large'));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => {
      const raw = Buffer.concat(chunks).toString('utf8');
      const ct = (req.headers['content-type'] || '').toLowerCase();
      if (ct.includes('application/json')) {
        try {
          resolve(raw ? JSON.parse(raw) : {});
        } catch {
          resolve({});
        }
      } else if (ct.includes('application/x-www-form-urlencoded')) {
        const params = new URLSearchParams(raw);
        const obj = {};
        for (const [k, v] of params.entries()) obj[k] = v;
        resolve(obj);
      } else {
        try {
          resolve(raw ? JSON.parse(raw) : {});
        } catch {
          resolve({ raw });
        }
      }
    });
    req.on('error', reject);
  });
}

function sendJson(res, status, data) {
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
  res.end(JSON.stringify(data));
}

function sendFile(res, filePath) {
  if (!fs.existsSync(filePath)) {
    res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Not found');
    return;
  }
  const ext = path.extname(filePath).toLowerCase();
  res.writeHead(200, {
    'Content-Type': MIME_TYPES[ext] || 'application/octet-stream',
    'Cache-Control': ext === '.html' ? 'no-store' : 'public, max-age=300'
  });
  fs.createReadStream(filePath).pipe(res);
}

function wantsJson(req) {
  const accept = (req.headers.accept || '').toLowerCase();
  const ct = (req.headers['content-type'] || '').toLowerCase();
  return accept.includes('application/json') || ct.includes('application/json') || req.headers['x-requested-with'] === 'fetch';
}

function extractInviteCode(input) {
  const raw = String(input || '').trim();
  if (!raw) return '';
  try {
    if (raw.startsWith('http://') || raw.startsWith('https://')) {
      const u = new URL(raw);
      return (u.searchParams.get('invite') || u.searchParams.get('code') || u.pathname.split('/').filter(Boolean).pop() || '').trim();
    }
  } catch {
    // ignore URL parse failure
  }
  if (raw.includes('invite=')) {
    const match = raw.match(/invite=([^&\s]+)/i);
    if (match) return match[1].trim();
  }
  return raw;
}

async function handleRequest(req, res) {
  if (IS_VERCEL) {
    state = loadState();
  }
  const url = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
  const pathname = url.pathname;

  // Static files under /public/
  if (pathname.startsWith('/public/')) {
    const rel = path.normalize(pathname.replace(/^\/public\//, '')).replace(/^(\.\.(\/|\\|$))+/, '');
    return sendFile(res, path.join(PUBLIC_DIR, rel));
  }

  // Root and /control/
  if (pathname === '/' || pathname === '/control' || pathname === '/control/') {
    const session = getSession(req);
    if (session) {
      return sendFile(res, path.join(PUBLIC_DIR, 'control.html'));
    }
    return sendFile(res, path.join(PUBLIC_DIR, 'login.html'));
  }

  // Broadcast Overlay (OBS Browser Source)
  if (pathname === '/overlay' || pathname === '/overlay/') {
    return sendFile(res, path.join(PUBLIC_DIR, 'overlay.html'));
  }

  // Auth: Primary Admin Login
  if (pathname === '/api/auth/login' && req.method === 'POST') {
    const body = await readBody(req);
    const password = String(body.password || '');
    const name = String(body.name || '').trim().slice(0, 40) || 'Lead Admin';

    if (password !== ADMIN_PASSWORD) {
      if (wantsJson(req)) return sendJson(res, 401, { ok: false, error: 'Invalid primary admin password.' });
      res.writeHead(302, { Location: '/control/?err=invalid_password' });
      return res.end();
    }

    setSessionCookie(res, { name, role: 'primary', permissions: ['all'] });
    pushAudit(name, 'primary', 'Signed in as Primary Admin');
    saveState();
    broadcastEvent('state', buildPublicSnapshot());

    if (wantsJson(req)) return sendJson(res, 200, { ok: true, user: { name, role: 'primary' } });
    res.writeHead(302, { Location: '/control/' });
    return res.end();
  }

  // Auth: 2nd Admin / Helper Invite Sign In
  if (pathname === '/api/auth/invite' && req.method === 'POST') {
    const body = await readBody(req);
    const code = extractInviteCode(body.invite);
    const name = String(body.name || '').trim().slice(0, 40) || 'Helper';

    const invite = state.invites.find((inv) => inv.code.toLowerCase() === code.toLowerCase());
    if (!invite || (invite.maxUses > 0 && invite.uses >= invite.maxUses)) {
      if (wantsJson(req)) return sendJson(res, 401, { ok: false, error: 'Invalid or expired invite code.' });
      res.writeHead(302, { Location: '/control/?err=invalid_invite' });
      return res.end();
    }

    invite.uses += 1;
    const role = invite.role || 'operator';
    setSessionCookie(res, { name, role, inviteCode: invite.code });
    pushAudit(name, role, `Joined via invite (${invite.code})`);
    saveState();
    broadcastEvent('state', buildPublicSnapshot());

    if (wantsJson(req)) return sendJson(res, 200, { ok: true, user: { name, role } });
    res.writeHead(302, { Location: '/control/' });
    return res.end();
  }

  if (pathname === '/api/auth/logout' && req.method === 'POST') {
    clearSessionCookie(res);
    return sendJson(res, 200, { ok: true });
  }

  if (pathname === '/api/me' && req.method === 'GET') {
    const session = getSession(req);
    if (!session) return sendJson(res, 401, { ok: false });
    return sendJson(res, 200, { ok: true, user: session });
  }

  // Invites management (Primary Admin or Co-Admin)
  if (pathname === '/api/invites' && req.method === 'GET') {
    const session = getSession(req);
    if (!session) return sendJson(res, 401, { ok: false });
    return sendJson(res, 200, { ok: true, invites: state.invites });
  }

  if (pathname === '/api/invites' && req.method === 'POST') {
    const session = getSession(req);
    if (!session) return sendJson(res, 401, { ok: false });
    if (session.role !== 'primary' && session.role !== 'co-admin') {
      return sendJson(res, 403, { ok: false, error: 'Only Primary or Co-Admin can issue invite codes.' });
    }
    const body = await readBody(req);
    const code = 'AW-' + crypto.randomBytes(3).toString('hex').toUpperCase();
    const newInvite = {
      code,
      role: ['co-admin', 'operator', 'observer'].includes(body.role) ? body.role : 'operator',
      label: String(body.label || '2nd Admin Invite').slice(0, 40),
      createdBy: session.name,
      createdAt: Date.now(),
      uses: 0,
      maxUses: Number(body.maxUses) || 5
    };
    state.invites.unshift(newInvite);
    pushAudit(session.name, session.role, `Issued invite ${code} (${newInvite.role})`);
    saveState();
    broadcastEvent('state', buildPublicSnapshot());
    return sendJson(res, 200, { ok: true, invite: newInvite });
  }

  if (pathname.startsWith('/api/invites/') && req.method === 'DELETE') {
    const session = getSession(req);
    if (!session) return sendJson(res, 401, { ok: false });
    if (session.role !== 'primary' && session.role !== 'co-admin') {
      return sendJson(res, 403, { ok: false, error: 'Forbidden' });
    }
    const code = decodeURIComponent(pathname.replace('/api/invites/', ''));
    state.invites = state.invites.filter((i) => i.code !== code);
    pushAudit(session.name, session.role, `Revoked invite ${code}`);
    saveState();
    broadcastEvent('state', buildPublicSnapshot());
    return sendJson(res, 200, { ok: true });
  }

  // SSE Real-time stream
  if (pathname === '/api/stream' && req.method === 'GET') {
    const session = getSession(req);
    const clientId = crypto.randomUUID();
    res.writeHead(200, {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache',
      'Connection': IS_VERCEL ? 'close' : 'keep-alive'
    });
    if (IS_VERCEL) {
      res.write(`retry: 2500\nevent: state\ndata: ${JSON.stringify(buildPublicSnapshot())}\n\n`);
      return res.end();
    }
    const client = { id: clientId, res, session };
    sseClients.add(client);
    if (session) {
      connectedOperators.set(clientId, { name: session.name, role: session.role, connectedAt: Date.now() });
    }
    res.write(`event: state\ndata: ${JSON.stringify(buildPublicSnapshot())}\n\n`);

    const ping = setInterval(() => {
      try { res.write(': keepalive\n\n'); } catch (_) {}
    }, 20000);

    req.on('close', () => {
      clearInterval(ping);
      sseClients.delete(client);
      connectedOperators.delete(clientId);
      broadcastEvent('operators', Array.from(connectedOperators.values()));
    });
    return;
  }

  // State GET
  if (pathname === '/api/state' && req.method === 'GET') {
    return sendJson(res, 200, buildPublicSnapshot());
  }

  // State PATCH
  if (pathname === '/api/state' && (req.method === 'PATCH' || req.method === 'POST')) {
    const session = getSession(req);
    if (!session) return sendJson(res, 401, { ok: false, error: 'Authentication required' });
    if (session.role === 'observer') return sendJson(res, 403, { ok: false, error: 'Observers cannot modify match state' });

    const body = await readBody(req);
    const auditMsg = body._audit;
    delete body._audit;

    pushHistory();
    state = deepMerge(state, body);
    if (auditMsg) {
      pushAudit(session.name, session.role, String(auditMsg).slice(0, 120));
    }
    saveState();
    const snap = buildPublicSnapshot();
    broadcastEvent('state', snap);
    return sendJson(res, 200, snap);
  }

  // Undo last match action
  if (pathname === '/api/state/undo' && req.method === 'POST') {
    const session = getSession(req);
    if (!session) return sendJson(res, 401, { ok: false });
    if (session.role === 'observer') return sendJson(res, 403, { ok: false });
    if (historyStack.length === 0) return sendJson(res, 400, { ok: false, error: 'Nothing to undo' });

    const prev = JSON.parse(historyStack.pop());
    state = deepMerge(state, prev);
    pushAudit(session.name, session.role, 'Undid previous match update');
    saveState();
    const snap = buildPublicSnapshot();
    broadcastEvent('state', snap);
    return sendJson(res, 200, snap);
  }

  // Reset Match
  if (pathname === '/api/state/reset' && req.method === 'POST') {
    const session = getSession(req);
    if (!session) return sendJson(res, 401, { ok: false });
    if (session.role === 'observer') return sendJson(res, 403, { ok: false });
    const body = await readBody(req);
    pushHistory();

    const fresh = createDefaultState();
    if (body.keepTeams) {
      state.clock = { seconds: 0, running: false };
      state.turtle = { countdown: 120, running: false, active: false, maxKills: 3 };
      state.lord = { countdown: 480, running: false, active: false, tier: 'Normal', marching: false, marchingSide: 'none' };
      for (const side of ['blue', 'red']) {
        state.teams[side].kills = 0;
        state.teams[side].turrets = 0;
        state.teams[side].turtles = 0;
        state.teams[side].lords = 0;
        state.teams[side].manualGold = 2500;
        state.teams[side].players = state.teams[side].players.map((p) => ({
          ...p, level: 1, k: 0, d: 0, a: 0, gold: 500, items: ['', '', '', '', '', '']
        }));
      }
    } else {
      state = {
        ...fresh,
        invites: state.invites,
        uiProfile: state.uiProfile,
        overlayConfig: state.overlayConfig
      };
    }
    pushAudit(session.name, session.role, body.keepTeams ? 'Reset match game stats (kept teams)' : 'Reset full tournament state');
    saveState();
    const snap = buildPublicSnapshot();
    broadcastEvent('state', snap);
    return sendJson(res, 200, snap);
  }

  // Swap Sides
  if (pathname === '/api/state/swap' && req.method === 'POST') {
    const session = getSession(req);
    if (!session) return sendJson(res, 401, { ok: false });
    if (session.role === 'observer') return sendJson(res, 403, { ok: false });
    pushHistory();
    const oldBlue = state.teams.blue;
    const oldRed = state.teams.red;
    state.teams.blue = { ...oldRed, color: oldBlue.color };
    state.teams.red = { ...oldBlue, color: oldRed.color };
    pushAudit(session.name, session.role, 'Swapped Blue and Red sides');
    saveState();
    const snap = buildPublicSnapshot();
    broadcastEvent('state', snap);
    return sendJson(res, 200, snap);
  }

  res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
  res.end('Not found');
}

module.exports = handleRequest;

if (require.main === module) {
  startTimers();
  const server = http.createServer(handleRequest);
  server.listen(PORT, HOST, () => {
    console.log(`Ashen Wings Studio v2 listening on http://${HOST}:${PORT}`);
  });
}
