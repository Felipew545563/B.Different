import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'DailyFlow — Admin',
  description: 'Gestão de frases, categorias e autores.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt">
      <body>{children}</body>
    </html>
  );
}
