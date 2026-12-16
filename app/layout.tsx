import type { Metadata, Viewport } from 'next';
import {
  Outfit,
  JetBrains_Mono,
  Plus_Jakarta_Sans,
} from 'next/font/google';
import './globals.css';

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
};

const outfit = Outfit({
  subsets: ['latin'],
  variable: '--font-outfit',
  display: 'swap',
});

const jakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  variable: '--font-jakarta',
  display: 'swap',
});

const jetbrains = JetBrains_Mono({
  subsets: ['latin'],
  variable: '--font-jetbrains',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'GitFolio Studio — Anime & Pixel GitHub README Workbench',
  description:
    'Analyze public GitHub repositories, inspect verified technology stacks, and craft anime key visual, Pixel Studio, and evidence-backed GitHub Profile READMEs.',
  icons: {
    icon: '/app-logo.jpg',
    apple: '/app-logo.jpg',
  },
  openGraph: {
    title: 'GitFolio Studio — Anime & Pixel GitHub README Workbench',
    description:
      'Turn public GitHub activity into real anime key visual hero banners, Pixel Studio rooms, and verified GitHub Profile READMEs.',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'GitFolio Studio — Anime & Pixel GitHub README Workbench',
    description:
      'Turn public GitHub activity into real anime key visual hero banners, Pixel Studio rooms, and verified GitHub Profile READMEs.',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      className={`${outfit.variable} ${jakarta.variable} ${jetbrains.variable}`}
    >
      <body suppressHydrationWarning className="bg-[#fbf8f5] text-[#181526] antialiased">
        {children}
      </body>
    </html>
  );
}
