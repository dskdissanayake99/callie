import type { Metadata } from 'next';
import { Inter, JetBrains_Mono } from 'next/font/google';
import './globals.css';

const inter = Inter({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700', '800'],
  variable: '--font-inter',
  display: 'swap',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  weight: ['500', '600', '700'],
  variable: '--font-jetbrains-mono',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'Callie — Live Operations Dashboard',
  description: 'Callie real-time call centre performance wallboard displaying 50 live agents.',
  icons: {
    icon: "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 36 36'%3E%3Crect width='36' height='36' rx='9' fill='%23091122'/%3E%3Cpath d='M9.5 19v-2.2a8.5 8.5 0 0 1 17 0V19' fill='none' stroke='%2338bdf8' stroke-width='2.4' stroke-linecap='round'/%3E%3Crect x='7' y='17.5' width='4.2' height='7.5' rx='2.1' fill='%2338bdf8'/%3E%3Crect x='24.8' y='17.5' width='4.2' height='7.5' rx='2.1' fill='%2338bdf8'/%3E%3Cpath d='M26.8 25c0 2.7-2.2 4.2-5.5 4.2H19' fill='none' stroke='%2394a3b8' stroke-width='2' stroke-linecap='round'/%3E%3Ccircle cx='18.5' cy='29.2' r='2' fill='%2334d399'/%3E%3C/svg%3E",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${inter.variable} ${jetbrainsMono.variable}`}>
      <body>{children}</body>
    </html>
  );
}
