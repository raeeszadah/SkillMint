'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  DollarSign,
  TrendingUp,
  Map,
  Briefcase,
  FileText,
  Lock,
  User,
  Settings,
} from 'lucide-react';
import { clsx } from 'clsx';

interface SidebarProps {
  unlockedModules?: {
    salary: boolean;
    skillGap: boolean;
    roadmap: boolean;
    opportunity: boolean;
  };
}

export function Sidebar({
  unlockedModules = { salary: true, skillGap: true, roadmap: true, opportunity: true },
}: SidebarProps) {
  const pathname = usePathname();

  const navItems = [
    {
      name: 'Dashboard',
      href: '/dashboard',
      icon: LayoutDashboard,
      unlocked: true,
    },
    {
      name: 'Profile Inputs',
      href: '/profile-input',
      icon: FileText,
      unlocked: true,
    },
    {
      name: 'Unified Profile',
      href: '/profile',
      icon: User,
      unlocked: true,
    },
    {
      name: 'Salary Intelligence',
      href: '/intelligence/salary',
      icon: DollarSign,
      unlocked: unlockedModules.salary,
    },
    {
      name: 'Skill Gap Analysis',
      href: '/intelligence/skill-gap',
      icon: TrendingUp,
      unlocked: unlockedModules.skillGap,
    },
    {
      name: 'Career Roadmap',
      href: '/intelligence/roadmap',
      icon: Map,
      unlocked: unlockedModules.roadmap,
    },
    {
      name: 'Opportunity Intelligence',
      href: '/intelligence/opportunity',
      icon: Briefcase,
      unlocked: unlockedModules.opportunity,
    },
    {
      name: 'Settings',
      href: '/settings',
      icon: Settings,
      unlocked: true,
    },
  ];

  return (
    <aside className="w-60 bg-[#F1F5F9] border-r border-surface-border flex flex-col h-screen sticky top-0">
      {/* Sidebar Header */}
      <div className="h-16 border-b border-surface-border px-5 flex items-center gap-2.5">
        <div className="w-7 h-7 rounded-btn bg-navy flex items-center justify-center text-mint font-bold text-sm">
          S
        </div>
        <span className="font-display font-semibold text-base text-navy tracking-tight">
          SkillMint
        </span>
      </div>

      {/* Nav List */}
      <nav aria-label="Main Navigation" className="flex-1 p-3 space-y-1 overflow-y-auto">
        {navItems.map((item) => {
          const isActive = pathname === item.href;
          const Icon = item.icon;

          if (!item.unlocked) {
            return (
              <div
                key={item.name}
                aria-disabled="true"
                className="flex items-center justify-between px-3 py-2.5 rounded-btn text-xs font-medium text-navy-muted opacity-60 cursor-not-allowed select-none"
                title="Locked — add more career sources to unlock"
              >
                <div className="flex items-center gap-2.5">
                  <Icon className="w-4 h-4 text-navy-muted" />
                  <span>{item.name}</span>
                </div>
                <Lock className="w-3.5 h-3.5 text-navy-muted" />
              </div>
            );
          }

          return (
            <Link
              key={item.name}
              href={item.href}
              className={clsx(
                'flex items-center gap-2.5 px-3 py-2.5 rounded-btn text-xs font-medium transition-colors',
                isActive
                  ? 'bg-primary-blue-light text-primary-blue font-semibold shadow-subtle'
                  : 'text-navy hover:bg-white/80 hover:text-primary-blue'
              )}
            >
              <Icon
                className={clsx(
                  'w-4 h-4',
                  isActive ? 'text-primary-blue' : 'text-navy-muted'
                )}
              />
              <span>{item.name}</span>
            </Link>
          );
        })}
      </nav>

      {/* Sidebar Footer Info */}
      <div className="p-4 border-t border-surface-border text-[11px] text-navy-muted flex items-center justify-between">
        <span>Dub-style UI v1.0</span>
        <span className="px-1.5 py-0.5 rounded-pill bg-mint-light text-mint-dark font-semibold">
          MVP
        </span>
      </div>
    </aside>
  );
}
