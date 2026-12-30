import { Sidebar } from '@/components/layout/sidebar';
import { UserButton } from '@clerk/nextjs';

export default function AuthenticatedLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen bg-surface-bg">
      {/* Sidebar Navigation */}
      <Sidebar />

      {/* Main Content Workspace */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Navbar */}
        <header className="h-16 border-b border-surface-border bg-white px-8 flex items-center justify-between sticky top-0 z-40">
          <div className="text-xs text-navy-muted font-medium">
            Career Workspace / <span className="text-navy font-semibold">Intelligence Engine</span>
          </div>
          <div className="flex items-center gap-3">
            <UserButton afterSignOutUrl="/" />
          </div>
        </header>

        {/* Dynamic Page View */}
        <main className="flex-1 p-8 max-w-[1440px] w-full mx-auto">{children}</main>
      </div>
    </div>
  );
}
