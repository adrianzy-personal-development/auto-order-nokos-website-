'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { api } from '@/lib/client';
import { Icon } from './icons';

export default function Home() {
  const [d, setD] = useState(null);
  useEffect(() => { api('stock').then(setD).catch(() => setD({ stock: [], wa: '62883846761579' })); }, []);
  const av = d ? d.stock.filter((s) => s.status === 'tersedia') : [];
  const wa = `https://wa.me/${d?.wa || '62883846761579'}?text=${encodeURIComponent('Halo admin, saya mau order nokos.')}`;
  return (
    <>
      <div className="card ban"><img src="/banner.png" alt="Juragan Nokos all negara" /></div>
      <div className="pills">
        {[['bolt', 'Proses cepat'], ['shield', 'Aman dan terpercaya'], ['globe', 'Harga bersaing']].map(([i, t]) => <span key={t} className="pill"><Icon n={i} s={14} />{t}</span>)}
        <span className="pill"><span className="live" />Support 24 jam</span>
      </div>
      <div className="card">
        <h1>Nomor global, harga lokal.</h1>
        <p style={{ marginTop: 8 }}>Pilih nomor dari stok yang tersedia, isi data akun, lalu admin akan mengonfirmasi pesananmu.</p>
        <div className="g2" style={{ marginTop: 18 }}>
          <div className="stat"><b>{d ? av.length : '-'}</b><span className="mu sm">Nomor tersedia</span></div>
          <div className="stat"><b>{d ? new Set(av.map((s) => s.country)).size : '-'}</b><span className="mu sm">Negara</span></div>
        </div>
        <Link href="/stok" className="go">Lihat stok nokos</Link>
        <a href={wa} target="_blank" rel="noreferrer" className="go sec"><Icon n="chat" s={18} />Chat admin di WhatsApp</a>
      </div>
    </>
  );
}
