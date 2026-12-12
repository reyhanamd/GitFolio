import type { Metadata } from 'next';
import {
  Bricolage_Grotesque,
  JetBrains_Mono,
  Plus_Jakarta_Sans,
} from 'next/font/google';
import './globals.css';

const bricolage = Bricolage_Grotesque({
  subsets: ['latin'],
  variable: '--font-bricolage',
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
  title: 'GitFolio README Studio',
  description:
    'Analyze public GitHub repositories, inspect verified technology stacks, and generate cleanly arranged, evidence-backed GitHub Profile READMEs with AI.',
  icons: {
    icon: '/app-logo.jpg',
    apple: '/app-logo.jpg',
  },
  openGraph: {
    title: 'GitFolio README Studio',
    description:
      'Turn your public GitHub activity into an evidence-backed developer intelligence profile and custom GitHub Profile README.',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'GitFolio README Studio',
    description:
      'Turn your public GitHub activity into an evidence-backed developer intelligence profile and custom GitHub Profile README.',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      className={`${bricolage.variable} ${jakarta.variable} ${jetbrains.variable}`}
    >
      <body suppressHydrationWarning className="antialiased">
        {children}
      </body>
    </html>
  );
}
