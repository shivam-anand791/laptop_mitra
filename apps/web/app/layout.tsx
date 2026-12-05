import './globals.css';
import type { Metadata } from 'next';
import { Inter, Caveat, Fraunces, JetBrains_Mono } from 'next/font/google';
import { CERTIFIED_BENCH_TRUST } from '@laptopmitra/types';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
});

const caveat = Caveat({
  subsets: ['latin'],
  weight: ['400', '600', '700'],
  variable: '--font-caveat',
  display: 'swap',
});

const fraunces = Fraunces({
  subsets: ['latin'],
  weight: ['400', '700'],
  variable: '--font-fraunces',
  display: 'swap',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  weight: ['400', '500', '700'],
  variable: '--font-jetbrains-mono',
  display: 'swap',
});

import { Providers } from './providers';

export const metadata: Metadata = {
  title: 'LaptopMitra | Certified Pre-Owned & Refurbished Laptops',
  description: `India's #1 marketplace for certified refurbished laptops. ${CERTIFIED_BENCH_TRUST.benchCheckCount}-point inspection, ${CERTIFIED_BENCH_TRUST.warrantyMonths}-month warranty, free express delivery, and flat ₹500 discounts with Mitra codes.`,
  icons: {
    icon: [
      { url: '/favicon.ico', sizes: 'any' },
      { url: '/favicon.svg', type: 'image/svg+xml' },
      { url: '/favicon-32x32.png', sizes: '32x32', type: 'image/png' },
      { url: '/favicon-16x16.png', sizes: '16x16', type: 'image/png' },
    ],
    apple: [
      { url: '/apple-touch-icon.png', sizes: '180x180', type: 'image/png' },
    ],
  },
  manifest: '/site.webmanifest',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${caveat.variable} ${fraunces.variable} ${jetbrainsMono.variable} h-full antialiased font-sans`}
    >
      <body className="min-h-full flex flex-col font-sans bg-[#F4F1EA] text-[#111110]">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
