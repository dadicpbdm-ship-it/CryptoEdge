import type { Metadata } from 'next';
import { Inter, JetBrains_Mono } from 'next/font/google';
import './globals.css';
import Providers from '@/components/providers/Providers';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  variable: '--font-mono',
  display: 'swap',
});

export const metadata: Metadata = {
  title: {
    default: 'CryptoEdge — Professional Crypto Trading Platform',
    template: '%s | CryptoEdge',
  },
  description:
    'Trade smarter with AI-powered signals, real-time market data, and advanced portfolio analytics.',
  keywords: ['crypto', 'trading', 'bitcoin', 'portfolio', 'AI signals', 'market data'],
  authors: [{ name: 'CryptoEdge Team' }],
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: 'https://cryptoedge.io',
    siteName: 'CryptoEdge',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${inter.variable} ${jetbrainsMono.variable} dark`}>
      <body className="min-h-screen bg-surface text-gray-100 font-sans antialiased">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
