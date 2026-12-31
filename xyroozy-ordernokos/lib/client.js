export const toast = (m, e) => window.dispatchEvent(new CustomEvent('toast', { detail: { m, e } }));
export async function api(a, data = {}) {
  const r = await fetch('/api', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ a, ...data }) });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(j.error || 'Terjadi kesalahan');
  return j;
}
export const rp = (n) => 'Rp' + Number(n).toLocaleString('id-ID');
export const ago = (t) => { const s = Math.floor((Date.now() - t) / 1000); return s < 60 ? 'baru saja' : s < 3600 ? Math.floor(s / 60) + ' menit lalu' : s < 86400 ? Math.floor(s / 3600) + ' jam lalu' : Math.floor(s / 86400) + ' hari lalu'; };
