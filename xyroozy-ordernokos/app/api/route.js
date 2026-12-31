import * as db from '@/lib/db';
import { hash, makeSession, readSession, rid, same, mask } from '@/lib/auth';

const ADMIN_EMAIL = 'yahoomarcelrikudo0@gmail.com';
const ADMIN_PASSWORD = '201115';
const ADMIN_WA = '62883846761579';
const J = (o, s = 200, h = {}) => new Response(JSON.stringify(o), { status: s, headers: { 'content-type': 'application/json', 'cache-control': 'no-store', ...h } });
const err = (m, s = 400) => J({ error: m }, s);
const cookie = (v, age) => `s=${v}; Path=/; HttpOnly; SameSite=Lax; Secure; Max-Age=${age}`;
const getCk = (req) => /(?:^|; )s=([^;]+)/.exec(req.headers.get('cookie') || '')?.[1];
const clean = (s, n = 200) => String(s ?? '').trim().slice(0, n);

async function log(type, u, info = '') {
  const l = await db.get('log', []);
  l.unshift({ t: Date.now(), type, u, info });
  await db.set('log', l.slice(0, 300));
}

export async function POST(req) {
  let b; try { b = await req.json(); } catch { return err('Format salah'); }
  const a = b.a;
  const ses = await readSession(getCk(req));
  const isAdmin = ses?.r === 'admin';
  const need = () => (ses ? null : err('Masuk dulu', 401));

  if (a === 'register') {
    const username = clean(b.username, 20).toLowerCase(), email = clean(b.email, 80).toLowerCase(), pw = String(b.password || '');
    if (!/^[a-z0-9_.]{3,20}$/.test(username)) return err('Username 3-20 karakter: huruf kecil, angka, titik, underscore');
    if (!/^\S+@\S+\.\S+$/.test(email)) return err('Email tidak valid');
    if (pw.length < 6) return err('Password minimal 6 karakter');
    const users = await db.get('users', {});
    if (users[username] || Object.values(users).some((u) => u.email === email) || username === 'admin') return err('Username atau email sudah terdaftar');
    const salt = rid(12);
    users[username] = { id: 'NK' + Math.floor(100000 + Math.random() * 900000), username, email, salt, hash: await hash(pw, salt), createdAt: Date.now(), lastSeen: Date.now() };
    await db.set('users', users);
    await log('daftar', username);
    return J({ ok: 1 }, 200, { 'set-cookie': cookie(await makeSession(username, 'user'), 604800) });
  }

  if (a === 'login') {
    const id = clean(b.login, 80).toLowerCase(), pw = String(b.password || '');
    const AE = ADMIN_EMAIL.toLowerCase(), AP = ADMIN_PASSWORD;
    if (AE && AP && (id === AE || id === 'admin') && same(pw, AP)) {
      await log('login admin', 'admin');
      return J({ ok: 1 }, 200, { 'set-cookie': cookie(await makeSession('admin', 'admin'), 604800) });
    }
    const users = await db.get('users', {});
    const u = Object.values(users).find((x) => x.username === id || x.email === id);
    if (!u || !same(await hash(pw, u.salt), u.hash)) return err('Akun atau password salah', 401);
    u.lastSeen = Date.now(); await db.set('users', users);
    await log('login', u.username);
    return J({ ok: 1 }, 200, { 'set-cookie': cookie(await makeSession(u.username, 'user'), 604800) });
  }

  if (a === 'logout') return J({ ok: 1 }, 200, { 'set-cookie': cookie('', 0) });

  if (a === 'me') {
    if (!ses) return J({ user: null });
    if (isAdmin) return J({ user: { username: 'admin', role: 'admin' } });
    const users = await db.get('users', {});
    const u = users[ses.u];
    if (!u) return J({ user: null });
    u.lastSeen = Date.now(); await db.set('users', users);
    return J({ user: { username: u.username, email: u.email, id: u.id, role: 'user' } });
  }

  if (a === 'stock') {
    const st = await db.get('stock', []);
    return J({ stock: st.map((s) => ({ id: s.id, country: s.country, code: s.code, price: s.price, status: s.status, num: mask(s.number), ...(isAdmin ? { full: s.number } : {}) })), wa: ADMIN_WA });
  }

  if (a === 'order') {
    const e = need(); if (e) return e;
    if (isAdmin) return err('Admin tidak bisa memesan');
    const accountId = clean(b.accountId, 30), accountName = clean(b.accountName, 30);
    if (!accountId || !accountName) return err('ID akun dan username akun wajib diisi');
    const st = await db.get('stock', []);
    const s = st.find((x) => x.id === b.stockId);
    if (!s || s.status !== 'tersedia') return err('Nomor sudah tidak tersedia');
    s.status = 'dipesan'; await db.set('stock', st);
    const os = await db.get('orders', []);
    const o = { id: rid(6), user: ses.u, accountId, accountName, stockId: s.id, country: s.country, price: s.price, status: 'menunggu', createdAt: Date.now(), msgs: [] };
    os.unshift(o); await db.set('orders', os);
    await log('order', ses.u, s.country);
    return J({ ok: 1, id: o.id });
  }

  if (a === 'orders') {
    const e = need(); if (e) return e;
    const os = await db.get('orders', []), st = await db.get('stock', []);
    const mine = isAdmin ? os : os.filter((o) => o.user === ses.u);
    return J({ orders: mine.map((o) => { const s = st.find((x) => x.id === o.stockId); const full = s && (isAdmin || o.status === 'selesai'); return { ...o, num: s ? (full ? s.number : mask(s.number)) : '-' }; }) });
  }

  if (a === 'msg') {
    const e = need(); if (e) return e;
    const text = clean(b.text, 500); if (!text) return err('Pesan kosong');
    const os = await db.get('orders', []);
    const o = os.find((x) => x.id === b.orderId);
    if (!o || (!isAdmin && o.user !== ses.u)) return err('Pesanan tidak ditemukan', 404);
    if (o.status === 'menunggu') return err('Chat dibuka setelah admin konfirmasi');
    o.msgs.push({ from: isAdmin ? 'admin' : ses.u, text, t: Date.now() });
    await db.set('orders', os);
    await log('chat', ses.u, o.id);
    return J({ ok: 1 });
  }

  // ===== Khusus admin =====
  if (!isAdmin) return err('Khusus admin', 403);

  if (a === 'a_status') {
    const os = await db.get('orders', []), st = await db.get('stock', []);
    const o = os.find((x) => x.id === b.orderId);
    if (!o || !['dikonfirmasi', 'selesai', 'ditolak'].includes(b.status)) return err('Data tidak valid');
    o.status = b.status;
    const s = st.find((x) => x.id === o.stockId);
    if (s) s.status = b.status === 'selesai' ? 'terjual' : b.status === 'ditolak' ? 'tersedia' : 'dipesan';
    await db.set('orders', os); await db.set('stock', st);
    return J({ ok: 1 });
  }

  if (a === 'a_add') {
    const country = clean(b.country, 40), code = clean(b.code, 6).toUpperCase(), number = clean(b.number, 25), price = Number(b.price);
    if (!country || !code || !/^\+?[\d\s-]{6,}$/.test(number) || !(price > 0)) return err('Lengkapi negara, kode, nomor, dan harga');
    const st = await db.get('stock', []);
    st.unshift({ id: rid(6), country, code, number, price, status: 'tersedia' });
    await db.set('stock', st);
    return J({ ok: 1 });
  }

  if (a === 'a_del') {
    const st = await db.get('stock', []);
    await db.set('stock', st.filter((x) => x.id !== b.id));
    return J({ ok: 1 });
  }

  if (a === 'a_users') {
    const users = Object.values(await db.get('users', {}));
    const day = new Date(); day.setHours(0, 0, 0, 0);
    return J({
      users: users.map(({ id, username, email, createdAt, lastSeen }) => ({ id, username, email, createdAt, lastSeen })).sort((x, y) => y.lastSeen - x.lastSeen),
      today: users.filter((u) => u.createdAt >= day.getTime()).length,
      log: (await db.get('log', [])).slice(0, 60),
    });
  }

  return err('Aksi tidak dikenal', 404);
}
