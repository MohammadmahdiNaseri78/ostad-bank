import { randomBytes, scryptSync, timingSafeEqual } from 'node:crypto';

export const base = '/ostad-bank/admin-panel';
const lifetime = 8 * 60 * 60 * 1000;
const cookieName = 'ostad_admin_session';
const state = globalThis[Symbol.for('ostad-bank-auth')] ??= { sessions: new Map(), attempts: new Map() };

export const json = (body, status = 200) => Response.json(body, {
  status, headers: { 'Cache-Control': 'no-store' }
});

export function sameOrigin(request) {
  const expected = process.env.ADMIN_ORIGIN || new URL(request.url).origin;
  return request.headers.get('origin') === expected;
}
function tokenOf(request) {
  return request.headers.get('cookie')?.split(';').map(s => s.trim()).find(s => s.startsWith(cookieName+'='))?.slice(cookieName.length+1);
}
export function authorized(request) {
  const token = tokenOf(request);
  const expires = state.sessions.get(token);
  if (!expires || Date.now() >= expires) {
    if (token) state.sessions.delete(token);
    return false;
  }
  return true;
}
export function limited(request) {
  const now = Date.now();
  const ip = request.headers.get('x-real-ip') || 'local';
  for (const [k,v] of state.attempts) if (now >= v.until) state.attempts.delete(k);
  const keys = ['all', 'ip:'+ip];
  if (keys.some(key => (state.attempts.get(key)?.count || 0) >= (key==='all'?60:6))) return true;
  for (const key of keys) {
    const entry = state.attempts.get(key) || {count:0,until:now+10*60*1000};
    entry.count++; state.attempts.set(key,entry);
  }
  return false;
}
export function verify(username, password) {
  if (typeof username !== 'string' || typeof password !== 'string' || password.length > 128) return false;
  const [salt, hash] = (process.env.ADMIN_PASSWORD_HASH || '').split(':');
  if (!salt || !hash) return false;
  const expected = Buffer.from(hash,'hex');
  if (expected.length !== 64) return false;
  const actual = scryptSync(password,salt,64,{N:32768,r:8,p:3,maxmem:64*1024*1024});
  return timingSafeEqual(actual, expected) && username === process.env.ADMIN_USERNAME;
}
function cookie(token, maxAge) {
  return cookieName+'='+token+'; Path='+base+'; HttpOnly; SameSite=Strict; Max-Age='+maxAge+
    (process.env.ADMIN_COOKIE_SECURE === 'false' ? '' : '; Secure');
}
export function login(request) {
  const now=Date.now();
  for (const [token,expires] of state.sessions) if (expires <= now) state.sessions.delete(token);
  const old=tokenOf(request);
  if (old) state.sessions.delete(old);
  const token=randomBytes(32).toString('hex');
  state.sessions.set(token,now+lifetime);
  const response=json({ok:true});
  response.headers.set('Set-Cookie',cookie(token,lifetime/1000));
  return response;
}
export function logout(request) {
  state.sessions.delete(tokenOf(request));
  const response=json({ok:true});
  response.headers.set('Set-Cookie',cookie('',0));
  return response;
}
