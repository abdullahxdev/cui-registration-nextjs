import type { Metadata } from 'next';
import localFont from 'next/font/local';
import { headers } from 'next/headers';
import { ThemeProvider } from 'next-themes';
import './globals.css';

// Inter (variable) from @fontsource-variable/inter, self-hosted by next/font/local:
// same result as next/font/google but the build needs no network access.
const inter = localFont({
  src: '../../node_modules/@fontsource-variable/inter/files/inter-latin-wght-normal.woff2',
  variable: '--font-inter',
  display: 'swap',
});

export const metadata: Metadata = {
  title: { default: 'CUI Registration', template: '%s | CUI Registration' },
  description: 'Course registration for COMSATS University Islamabad',
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  // nonce created by middleware.ts; next-themes needs it for its small inline script
  const nonce = (await headers()).get('x-nonce') ?? undefined;
  return (
    // suppressHydrationWarning: next-themes sets the theme class before React hydrates
    <html lang="en" suppressHydrationWarning>
      <body className={`${inter.variable} font-sans`}>
        <ThemeProvider attribute="class" defaultTheme="system" enableSystem disableTransitionOnChange nonce={nonce}>
          {children}
        </ThemeProvider>
      </body>
    </html>
  );
}
