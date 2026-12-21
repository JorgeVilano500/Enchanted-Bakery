import type { Metadata } from 'next';
import { Caveat_Brush, Dancing_Script, Kaushan_Script, Nunito } from 'next/font/google';
import { SpeedInsights } from '@vercel/speed-insights/next';
import { site } from '@/content/en/common';
import './globals.css';

// Closest matches to the business card lettering (design_system.md §3).
const caveatBrush = Caveat_Brush({ weight: '400', subsets: ['latin'], variable: '--font-caveat-brush' });
const kaushanScript = Kaushan_Script({ weight: '400', subsets: ['latin'], variable: '--font-kaushan-script' });
const dancingScript = Dancing_Script({ subsets: ['latin'], variable: '--font-dancing-script' });
const nunito = Nunito({ subsets: ['latin'], variable: '--font-nunito' });

export const metadata: Metadata = {
  title: site.name,
  description: site.description,
};

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html
      lang="en"
      className={`${caveatBrush.variable} ${kaushanScript.variable} ${dancingScript.variable} ${nunito.variable}`}
    >
      <body>
        {children}
        <SpeedInsights />
      </body>
    </html>
  );
}
