// Server-only Upstash configuration. Never import this module from client components.
const U = 'https://aware-parakeet-83864.upstash.io';
const T = 'gQAAAAAAAUeYAAIgcDEwZTVlODMzMDljM2Y0MmViYjFjNWM2MDVkNWM5ZDVjMQ';
const mem = globalThis.__mem || (globalThis.__mem = {});
export async function get(k, d) {
  const r = await fetch(`${U}/get/${encodeURIComponent(k)}`, { headers: { Authorization: `Bearer ${T}` }, cache: 'no-store' });
  if (!r.ok) throw new Error(`Redis GET failed: ${r.status}`);
  const j = await r.json();
  return j.result != null ? JSON.parse(j.result) : d;
}
export async function set(k, v) {
  const r = await fetch(`${U}/set/${encodeURIComponent(k)}`, { method: 'POST', headers: { Authorization: `Bearer ${T}`, 'Content-Type': 'application/json' }, body: JSON.stringify(v), cache: 'no-store' });
  if (!r.ok) throw new Error(`Redis SET failed: ${r.status}`);
}
