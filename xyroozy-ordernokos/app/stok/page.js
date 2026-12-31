'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { api, toast, rp } from '@/lib/client';

export default function Stok() {
  const r = useRouter();
  const [d, setD] = useState(null), [q, setQ] = useState(''), [me, setMe] = useState(null);
  const [sel, setSel] = useState(null), [f, setF] = useState({ accountId: '', accountName: '' }), [busy, setBusy] = useState(false);
  const load = () => api('stock').then(setD).catch(() => setD({ stock: [] }));
  useEffect(() => { load(); api('me').then((x) => { setMe(x.user); if (x.user) setF({ accountId: x.user.id || '', accountName: x.user.username || '' }); }).catch(() => {}); }, []);
  const list = (d?.stock || []).filter((s) => (s.country + s.code).toLowerCase().includes(q.toLowerCase()));

  const pick = (s) => {
    if (!me) { toast('Masuk dulu untuk memesan', true); r.push('/akun'); return; }
    if (me.role === 'admin') { toast('Admin tidak bisa memesan', true); return; }
    setSel(sel === s.id ? null : s.id);
  };
  const confirm = async () => {
    setBusy(true);
    try { await api('order', { stockId: sel, ...f }); toast('Pesanan dikirim, tunggu konfirmasi admin'); setSel(null); r.push('/akun'); }
    catch (e) { toast(e.message, true); load(); }
    setBusy(false);
  };

  return (
    <>
      <div className="card">
        <h2>Stok nokos</h2>
        <p>Nomor disensor. Tersedia: {(d?.stock || []).filter((s) => s.status === 'tersedia').length}</p>
        <div className="field"><input placeholder="Cari negara atau kode" value={q} onChange={(e) => setQ(e.target.value)} /></div>
      </div>
      {!d && <div className="spin" />}
      {d && !list.length && <p style={{ textAlign: 'center' }}>Belum ada stok. Cek lagi nanti atau chat admin.</p>}
      <div className="col">
        {list.map((s, i) => (
          <div key={s.id} className="item" style={{ animationDelay: `${Math.min(i, 8) * 0.05}s` }}>
            <div className="row">
              <div className="ic d">{s.code}</div>
              <div className="sp1"><h3 className="tru">{s.country}</h3><span className="m sm mu">{s.num}</span></div>
              <div style={{ textAlign: 'right' }}>
                <b className="d">{rp(s.price)}</b><br />
                {s.status === 'tersedia' ? <button className="btn hi" onClick={() => pick(s)}>Order</button> : <span className="badge">{s.status}</span>}
              </div>
            </div>
            {sel === s.id && (
              <div style={{ animation: 'up .4s var(--e)' }}>
                <p className="sm" style={{ marginTop: 12 }}>Isi data akun, lalu konfirmasi.</p>
                <div className="field"><input placeholder="ID akun" value={f.accountId} onChange={(e) => setF({ ...f, accountId: e.target.value })} /></div>
                <div className="field"><input placeholder="Username akun" value={f.accountName} onChange={(e) => setF({ ...f, accountName: e.target.value })} /></div>
                <button className="go" disabled={busy} onClick={confirm}>{busy ? <i className="sp" /> : 'Konfirmasi pesanan'}</button>
              </div>
            )}
          </div>
        ))}
      </div>
    </>
  );
}
