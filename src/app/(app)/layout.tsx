import AppShell from '@/components/shell/AppShell';

// Server layout: pages below it stay server components; AppShell is the client boundary.
export default function AppLayout({ children }: { children: React.ReactNode }) {
  return <AppShell>{children}</AppShell>;
}
