import './globals.css';
import { Inter, Space_Grotesk, JetBrains_Mono, Archivo_Black } from 'next/font/google';
import Shell from './Shell';

const fi = Inter({ subsets: ['latin'], variable: '--fi' });
const fd = Space_Grotesk({ subsets: ['latin'], variable: '--fd' });
const fm = JetBrains_Mono({ subsets: ['latin'], variable: '--fm' });
const fx = Archivo_Black({ weight: '400', subsets: ['latin'], variable: '--fx' });

export const metadata = { title: 'Yánnyz Orders Nokos', description: 'Nomor global, harga lokal. Nokos semua negara saat stok tersedia.' };
export const viewport = { width: 'device-width', initialScale: 1, viewportFit: 'cover', themeColor: '#0B0B0C' };

export default function RootLayout({ children }) {
  return (
    <html lang="id" className={`${fi.variable} ${fd.variable} ${fm.variable} ${fx.variable}`}>
      <body><Shell>{children}</Shell></body>
    </html>
  );
}
