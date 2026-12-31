'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { Icon } from './icons';

const TABS = [{ href: '/', l: 'Beranda', i: 'home' }, { href: '/stok', l: 'Stok', i: 'grid' }, { href: '/akun', l: 'Akun', i: 'user' }];

export default function Shell({ children }) {
  const p = usePathname();
  const [open, setOpen] = useState(false);
  const [ig, setIg] = useState(0);
  const [ts, setTs] = useState([]);
  const [theme, setTheme] = useState('dark');
  const [styleOpen, setStyleOpen] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem('xyroozy-style');
    if (['dark', 'glass', 'minimal', 'neo'].includes(saved)) setTheme(saved);
  }, []);
  useEffect(() => { localStorage.setItem('xyroozy-style', theme); }, [theme]);

  useEffect(() => { const a = setTimeout(() => setIg(1), 80), b = setTimeout(() => setIg(2), 1300); return () => { clearTimeout(a); clearTimeout(b); }; }, []);
  useEffect(() => { setOpen(false); }, [p]);
  useEffect(() => {
    const h = (e) => { const id = Math.random(); setTs((t) => [...t, { id, ...e.detail }]); setTimeout(() => setTs((t) => t.filter((x) => x.id !== id)), 3200); };
    window.addEventListener('toast', h);
    return () => window.removeEventListener('toast', h);
  }, []);

  const idx = Math.max(0, TABS.findIndex((t) => t.href === p));
  return (
    <div className="app" data-theme={theme} onContextMenu={(e) => e.preventDefault()}>
      <div id="ig" className={ig === 2 ? 'out' : ''}>
        <div className={'igb' + (ig >= 1 ? ' x' : '')}>
          <div className="igl"><i /><span className="d">Yánnyz Orders Nokos</span></div>
        </div>
      </div>

      <header>
        <div className="hd">
          <Link href="/" className="logo"><span className="sq"><Icon n="sim" s={20} /></span>Yánnyz Orders</Link>
          <button id="mb" aria-label="Menu" className={'ib sq' + (open ? ' open' : '')} onClick={() => setOpen(!open)}>
            <span className="ln"><b /><b /><b /></span>
          </button>
        </div>
        <div className={'mw' + (open ? ' open' : '')}>
          <div style={{ overflow: 'hidden' }}>
            <nav>
              <Link href="/tentang"><Icon n="globe" s={18} />Tentang</Link>
              <Link href="/stok"><Icon n="grid" s={18} />Stok nokos</Link>
              <Link href="/akun"><Icon n="user" s={18} />Akun dan pesanan</Link>
              <button className={'style-trigger' + (styleOpen ? ' active' : '')} onClick={() => setStyleOpen(!styleOpen)} aria-expanded={styleOpen}>
                <span className="style-trigger-label"><span className="style-glyph">◈</span>Style website</span><span className="style-chevron">{styleOpen ? '−' : '+'}</span>
              </button>
              <div className={'style-options' + (styleOpen ? ' show' : '')}>
                {[{id:'dark',name:'Dark original',desc:'Dark minimalist premium',mark:'●'},{id:'glass',name:'Glassmorphism',desc:'Frosted glass dan blur',mark:'◇'},{id:'minimal',name:'Minimalism',desc:'Clean dan typography-first',mark:'□'},{id:'neo',name:'Neobrutalism',desc:'Tebal, bold, shadow keras',mark:'■'}].map((x) => (
                  <button type="button" key={x.id} className={'style-option' + (theme === x.id ? ' selected' : '')} onClick={() => { setTheme(x.id); setStyleOpen(false); }}>
                    <span className="style-mark">{x.mark}</span><span className="style-copy"><b>{x.name}</b><small>{x.desc}</small></span><span className="style-check">{theme === x.id ? '✓' : ''}</span>
                  </button>
                ))}
              </div>
            </nav>
          </div>
        </div>
      </header>

      <main key={p} className="wrap pg">{children}</main>

      <div className="bn">
        <div>
          <span className="ind" style={{ transform: `translateX(${idx * 100}%)` }} />
          {TABS.map((t, i) => (
            <Link key={t.href} href={t.href} className={i === idx ? 'on' : ''}><Icon n={t.i} />{t.l}</Link>
          ))}
        </div>
      </div>

      <div className="tw">{ts.map((t) => <div key={t.id} className={'t' + (t.e ? ' e' : '')}><i />{t.m}</div>)}</div>
    </div>
  );
}
