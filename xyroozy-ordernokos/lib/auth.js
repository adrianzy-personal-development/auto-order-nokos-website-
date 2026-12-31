const enc = new TextEncoder();
const b64 = (buf) => btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const secret = () => 'xyroozy-orders-session-secret-rotate-before-public-release-2026';
async function hmac(s) {
  const k = await crypto.subtle.importKey('raw', enc.encode(secret()), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  return b64(await crypto.subtle.sign('HMAC', k, enc.encode(s)));
}
export async function hash(pw, salt) {
  const k = await crypto.subtle.importKey('raw', enc.encode(pw), 'PBKDF2', false, ['deriveBits']);
  return b64(await crypto.subtle.deriveBits({ name: 'PBKDF2', salt: enc.encode(salt), iterations: 100000, hash: 'SHA-256' }, k, 256));
}
export async function makeSession(u, r) {
  const p = btoa(JSON.stringify({ u, r, e: Date.now() + 6048e5 }));
  return p + '.' + (await hmac(p));
}
export async function readSession(c) {
  if (!c) return null;
  const [p, s] = c.split('.');
  if (!p || s !== (await hmac(p))) return null;
  try { const o = JSON.parse(atob(p)); return o.e > Date.now() ? o : null; } catch { return null; }
}
export const rid = (n = 8) => b64(crypto.getRandomValues(new Uint8Array(n))).replace(/[-_]/g, 'x').slice(0, n);
export const same = (a, b) => {
  a = String(a); b = String(b);
  if (a.length !== b.length) return false;
  let d = 0; for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return !d;
};
// Sensor nomor: tampilkan 3 digit awal dan 2 digit akhir saja
export function mask(n) {
  const total = (n.match(/\d/g) || []).length; let i = 0;
  return n.replace(/\d/g, (d) => { i++; return i <= 3 || i > total - 2 ? d : '*'; });
}
