'use client';
import { useCallback, useEffect, useRef, useState } from 'react';
import { api, toast, rp, ago } from '@/lib/client';
import { Icon } from '../icons';

const WA = '62883846761579';
const ST = { menunggu: '', dikonfirmasi: 'ok', selesai: 'ok', ditolak: 'bad' };

export default function Akun() {
  const [me, setMe] = useState(undefined);
  const load = useCallback(() => api('me').then((r) => setMe(r.user || null)).catch(() => setMe(null)), []);
  useEffect(() => { load(); }, [load]);
  if (me === undefined) return <div className="card"><div className="spin" /></div>;
  if (!me) return <Auth onDone={load} />;
  return <Panel me={me} onOut={load} />;
}

function Auth({ onDone }) {
  const [up, setUp] = useState(false), [f, setF] = useState({ username: '', email: '', login: '', password: '' }), [busy, setBusy] = useState(false), [sh, setSh] = useState(false);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const go = async () => {
    setBusy(true);
    try { await api(up ? 'register' : 'login', f); toast(up ? 'Akun dibuat' : 'Berhasil masuk'); onDone(); }
    catch (e) { toast(e.message, true); setSh(true); setTimeout(() => setSh(false), 450); }
    setBusy(false);
  };
  return (
    <div className="card">
      <div className="chips"><button className={'chip' + (!up ? ' hi' : '')} onClick={() => setUp(false)}>Masuk</button><button className={'chip' + (up ? ' hi' : '')} onClick={() => setUp(true)}>Daftar</button></div>
      <h2 style={{ marginTop: 16 }}>{up ? 'Buat akun' : 'Masuk ke akun'}</h2>
      <p>{up ? 'Daftar dulu sebelum memesan nokos.' : 'Pakai username atau email.'}</p>
      {up ? (<>
        <div className={'field' + (sh ? ' sh' : '')}><input placeholder="Username" autoCapitalize="none" value={f.username} onChange={set('username')} /></div>
        <div className={'field' + (sh ? ' sh' : '')}><input placeholder="Email" type="email" value={f.email} onChange={set('email')} /></div>
      </>) : <div className={'field' + (sh ? ' sh' : '')}><input placeholder="Username atau email" autoCapitalize="none" value={f.login} onChange={set('login')} /></div>}
      <div className={'field' + (sh ? ' sh' : '')}><input placeholder="Password" type="password" value={f.password} onChange={set('password')} onKeyDown={(e) => e.key === 'Enter' && go()} /></div>
      <button className="go" disabled={busy} onClick={go}>{busy ? <i className="sp" /> : up ? 'Daftar' : 'Masuk'}</button>
    </div>
  );
}

function Panel({ me, onOut }) {
  const admin = me.role === 'admin';
  const [tab, setTab] = useState('orders');
  const out = async () => { await api('logout'); toast('Sudah keluar'); onOut(); };
  return (
    <>
      <div className="card">
        <div className="row">
          <div className="ic"><Icon n="user" /></div>
          <div className="sp1"><h3 className="tru">{me.username}</h3><span className="sm mu tru" style={{ display: 'block' }}>{admin ? 'Administrator' : `ID ${me.id} - ${me.email}`}</span></div>
          <button className="btn" onClick={out}><Icon n="out" s={16} />Keluar</button>
        </div>
        {admin && <div className="chips" style={{ marginTop: 16 }}>{[['orders', 'Pesanan'], ['stock', 'Stok'], ['users', 'Pengguna']].map(([k, l]) => <button key={k} className={'chip' + (tab === k ? ' hi' : '')} onClick={() => setTab(k)}>{l}</button>)}</div>}
      </div>
      {(!admin || tab === 'orders') && <Orders admin={admin} />}
      {admin && tab === 'stock' && <AdminStock />}
      {admin && tab === 'users' && <AdminUsers />}
    </>
  );
}

function Orders({ admin }) {
  const [os, setOs] = useState(null), [open, setOpen] = useState(null);
  const load = useCallback(() => api('orders').then((r) => setOs(r.orders)).catch(() => {}), []);
  useEffect(() => { load(); const t = setInterval(load, 5000); return () => clearInterval(t); }, [load]);
  const setS = async (orderId, status) => { try { await api('a_status', { orderId, status }); toast('Status diperbarui'); load(); } catch (e) { toast(e.message, true); } };
  if (!os) return <div className="spin" />;
  if (!os.length) return <p style={{ textAlign: 'center' }}>Belum ada pesanan. Pilih nomor di halaman Stok.</p>;
  return (
    <div className="col">
      {os.map((o, i) => (
        <div key={o.id} className="item" style={{ animationDelay: `${Math.min(i, 8) * 0.05}s` }}>
          <div className="row">
            <div className="sp1"><h3 className="tru">{o.country}</h3><span className="m sm mu">{o.num}</span></div>
            <div style={{ textAlign: 'right' }}><b className="d">{rp(o.price)}</b><br /><span className={'badge ' + ST[o.status]}>{o.status}</span></div>
          </div>
          <p className="sm" style={{ marginTop: 8 }}>{admin && <>Pemesan {o.user}. </>}ID akun {o.accountId}, username {o.accountName}. {ago(o.createdAt)}</p>
          <div className="chips" style={{ marginTop: 10 }}>
            {admin && o.status === 'menunggu' && <><button className="btn hi" onClick={() => setS(o.id, 'dikonfirmasi')}>Konfirmasi</button><button className="btn bad" onClick={() => setS(o.id, 'ditolak')}>Tolak</button></>}
            {admin && o.status === 'dikonfirmasi' && <button className="btn hi" onClick={() => setS(o.id, 'selesai')}>Tandai selesai</button>}
            {!admin && o.status === 'dikonfirmasi' && <a className="btn hi" target="_blank" rel="noreferrer" href={`https://wa.me/${WA}?text=${encodeURIComponent(`Halo admin, saya mau bayar pesanan ${o.id} (${o.country}).`)}`}><Icon n="chat" s={16} />Bayar via WhatsApp</a>}
            {o.status !== 'menunggu' && <button className="btn" onClick={() => setOpen(open === o.id ? null : o.id)}><Icon n="chat" s={16} />Chat</button>}
          </div>
          {open === o.id && <Chat o={o} admin={admin} reload={load} />}
        </div>
      ))}
    </div>
  );
}

function Chat({ o, admin, reload }) {
  const [t, setT] = useState(''), box = useRef(null);
  useEffect(() => { box.current?.scrollTo({ top: 1e6, behavior: 'smooth' }); }, [o.msgs.length]);
  const send = async () => {
    if (!t.trim()) return;
    try { await api('msg', { orderId: o.id, text: t }); setT(''); reload(); } catch (e) { toast(e.message, true); }
  };
  const mine = (m) => (admin ? m.from === 'admin' : m.from !== 'admin');
  return (
    <div className="chat">
      <div className="log" ref={box}>
        {!o.msgs.length && <p className="sm">Belum ada pesan. Mulai chat dengan {admin ? 'pemesan' : 'admin'}.</p>}
        {o.msgs.map((m, i) => <div key={i} className={'bub' + (mine(m) ? ' me' : '')}><small>{m.from}</small>{m.text}</div>)}
      </div>
      <div className="field" style={{ marginTop: 0 }}>
        <input placeholder="Tulis pesan" value={t} onChange={(e) => setT(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && send()} />
        <button className="sq" aria-label="Kirim" onClick={send}><Icon n="send" s={18} /></button>
      </div>
    </div>
  );
}

function AdminStock() {
  const [st, setSt] = useState(null), [f, setF] = useState({ country: '', code: '', number: '', price: '' });
  const load = () => api('stock').then((r) => setSt(r.stock)).catch(() => {});
  useEffect(() => { load(); }, []);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const add = async () => { try { await api('a_add', f); toast('Stok ditambahkan'); setF({ country: '', code: '', number: '', price: '' }); load(); } catch (e) { toast(e.message, true); } };
  const del = async (id) => { await api('a_del', { id }); toast('Stok dihapus'); load(); };
  return (
    <>
      <div className="card">
        <h3>Tambah stok</h3>
        <div className="field"><input placeholder="Negara" value={f.country} onChange={set('country')} /></div>
        <div className="field"><input placeholder="Kode negara (US)" value={f.code} onChange={set('code')} /></div>
        <div className="field"><input placeholder="Nomor lengkap (+1 415 555 0132)" value={f.number} onChange={set('number')} /></div>
        <div className="field"><input placeholder="Harga (angka)" inputMode="numeric" value={f.price} onChange={set('price')} /></div>
        <button className="go" onClick={add}>Simpan stok</button>
      </div>
      {!st ? <div className="spin" /> : <div className="col">{st.map((s) => (
        <div key={s.id} className="item row">
          <div className="ic d">{s.code}</div>
          <div className="sp1"><h3 className="tru">{s.country}</h3><span className="m sm mu">{s.full}</span><br /><span className="sm mu">{rp(s.price)} - {s.status}</span></div>
          <button className="sq" aria-label="Hapus" onClick={() => del(s.id)}><Icon n="trash" s={18} /></button>
        </div>))}</div>}
    </>
  );
}

function AdminUsers() {
  const [d, setD] = useState(null);
  useEffect(() => { const l = () => api('a_users').then(setD).catch(() => {}); l(); const t = setInterval(l, 8000); return () => clearInterval(t); }, []);
  if (!d) return <div className="spin" />;
  const on = d.users.filter((u) => Date.now() - u.lastSeen < 120000).length;
  return (
    <>
      <div className="g3">
        <div className="stat"><b>{d.users.length}</b><span className="mu sm">Total</span></div>
        <div className="stat"><b><span className="live" /> {on}</b><span className="mu sm">Online</span></div>
        <div className="stat"><b>{d.today}</b><span className="mu sm">Daftar hari ini</span></div>
      </div>
      <div className="card col"><h3>Pengguna</h3>
        {d.users.map((u) => <div key={u.id} className="row"><div className="sp1"><b className="tru" style={{ display: 'block' }}>{u.username}</b><span className="sm mu tru" style={{ display: 'block' }}>{u.id} - {u.email}</span></div><span className="sm mu">{ago(u.lastSeen)}</span></div>)}
        {!d.users.length && <p>Belum ada pengguna.</p>}
      </div>
      <div className="card col"><h3>Aktivitas terbaru</h3>
        {d.log.map((l, i) => <div key={i} className="row"><span className="badge">{l.type}</span><span className="sp1 sm tru">{l.u} {l.info}</span><span className="sm mu">{ago(l.t)}</span></div>)}
        {!d.log.length && <p>Belum ada aktivitas.</p>}
      </div>
    </>
  );
}
