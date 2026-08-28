import React, { useState } from 'react';
import {
  AlertTriangle,
  Building2,
  CheckCircle2,
  Flame,
  LayoutDashboard,
  Layers,
  MapPin,
  PlusCircle,
  RotateCcw,
  Search,
  ShieldAlert,
  ShieldCheck,
  Ticket,
  Key,
  User,
  Sliders,
  History,
  FileText,
  Sparkles,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { NotificationCenter } from './NotificationCenter';
import { RoleSwitcherModal } from './RoleSwitcherModal';
import { UserRole } from '../types';

interface NavbarProps {
  currentPath: string;
  onNavigate: (path: string) => void;
  onResetDemo?: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentPath,
  onNavigate,
  onResetDemo,
}) => {
  const { user, role } = useAuth();
  const [isResetting, setIsResetting] = useState(false);
  const [showMobileMenu, setShowMobileMenu] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [isRoleModalOpen, setIsRoleModalOpen] = useState(false);

  const handleReset = async () => {
    if (!onResetDemo) return;
    setIsResetting(true);
    try {
      await onResetDemo();
    } finally {
      setTimeout(() => setIsResetting(false), 600);
    }
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      onNavigate(`/tickets?q=${encodeURIComponent(searchQuery.trim())}`);
    }
  };

  // Dynamic navigation items based on authenticated role
  const getNavItems = () => {
    if (role === 'CITIZEN') {
      return [
        { label: 'File Report', path: '/report', icon: PlusCircle, isAction: true },
        { label: 'My Complaints', path: '/citizen-portal', icon: FileText },
        { label: 'Public Map', path: '/map', icon: MapPin },
        { label: 'Civic Explorer', path: '/', icon: LayoutDashboard },
      ];
    }

    if (role === 'OFFICER') {
      return [
        { label: 'Field Work Orders', path: '/tickets', icon: Ticket },
        { label: 'Incident Review', path: '/dashboard', icon: Layers },
        { label: 'File Report', path: '/report', icon: PlusCircle, isAction: true },
        { label: 'Risk Map', path: '/map', icon: MapPin },
        { label: '🚨 Escalations', path: '/escalations', icon: ShieldAlert },
      ];
    }

    // ADMIN
    return [
      { label: 'Control Center', path: '/dashboard', icon: LayoutDashboard },
      { label: '🚨 Escalation Hub', path: '/escalations', icon: ShieldAlert },
      { label: 'Work Orders', path: '/tickets', icon: Ticket },
      { label: 'SLA Config & Demo', path: '/sla-rules', icon: Sliders },
      { label: 'Audit Trail', path: '/audit-logs', icon: History },
      { label: 'Civic Map', path: '/map', icon: MapPin },
      { label: 'File Report', path: '/report', icon: PlusCircle, isAction: true },
    ];
  };

  const navItems = getNavItems();

  const getRoleBadgeStyle = (r: UserRole) => {
    switch (r) {
      case 'ADMIN':
        return 'bg-purple-950/80 text-purple-300 border-purple-500/40 ring-1 ring-purple-500/30';
      case 'OFFICER':
        return 'bg-blue-950/80 text-blue-300 border-blue-500/40 ring-1 ring-blue-500/30';
      case 'CITIZEN':
        return 'bg-emerald-950/80 text-emerald-300 border-emerald-500/40 ring-1 ring-emerald-500/30';
    }
  };

  return (
    <>
      <header className="sticky top-0 z-40 w-full bg-slate-900 border-b border-slate-800 text-white shadow-md">
        {/* Top Telemetry / Status Bar */}
        <div className="bg-slate-950/90 border-b border-slate-800/80 px-4 py-1 text-xs text-slate-400">
          <div className="max-w-7xl mx-auto flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <span className="inline-flex items-center gap-1 rounded bg-indigo-500/20 px-2 py-0.5 text-[10px] font-bold text-indigo-300 ring-1 ring-indigo-400/30">
                TAMIL NADU CIVIC AI
              </span>
              <span className="hidden md:inline text-[11px] text-slate-400">
                Autonomous AI Triage, 4-Tier SLA Escalation & RBAC Accountability Engine
              </span>
            </div>

            <div className="flex items-center gap-3 text-[11px]">
              {/* Quick Persona Switcher Trigger */}
              <button
                onClick={() => setIsRoleModalOpen(true)}
                className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-indigo-600/30 hover:bg-indigo-600/50 text-indigo-200 border border-indigo-500/30 text-[10px] font-bold transition-all"
                title="Switch between Citizen, Officer, and Admin personas"
              >
                <Key className="w-3 h-3 text-indigo-400" />
                <span>Switch Role ({role})</span>
              </button>

              <div className="hidden sm:flex items-center gap-1.5 bg-slate-900 px-2 py-0.5 rounded border border-slate-800 text-slate-300">
                <span className="w-2 h-2 rounded-full bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.6)] animate-pulse" />
                <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400">
                  Escalation Monitor:
                </span>
                <span className="text-[10px] font-bold text-emerald-400">Active</span>
              </div>

              {onResetDemo && (
                <button
                  id="btn-reset-demo-data"
                  onClick={handleReset}
                  disabled={isResetting}
                  title="Reset Demo Dataset to Initial Seed Data"
                  className="flex items-center gap-1 text-[11px] text-slate-400 hover:text-white transition-colors disabled:opacity-50"
                >
                  <RotateCcw
                    className={`h-3 w-3 ${isResetting ? 'animate-spin text-indigo-400' : ''}`}
                  />
                  <span className="hidden lg:inline">Reset Seed</span>
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Main Command Bar */}
        <div className="max-w-7xl mx-auto flex h-16 items-center justify-between px-4 sm:px-6 lg:px-8">
          {/* Brand */}
          <div
            id="nav-brand"
            onClick={() => onNavigate('/')}
            className="flex items-center gap-3 cursor-pointer group select-none flex-shrink-0"
          >
            <div className="w-8 h-8 bg-indigo-500 rounded-md flex items-center justify-center font-bold text-lg italic text-white shadow-md shadow-indigo-500/30 group-hover:bg-indigo-400 transition-all">
              U
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="font-bold tracking-tight text-lg text-white">
                  URBAN<span className="text-indigo-400">PULSE</span>
                </span>
                <span className="rounded bg-indigo-900/60 px-1.5 py-0.5 text-[9px] font-bold text-indigo-300 ring-1 ring-indigo-400/30">
                  RBAC AI
                </span>
              </div>
              <p className="text-[10px] text-slate-400 uppercase tracking-widest font-semibold leading-none mt-0.5">
                Civic Intelligence
              </p>
            </div>
          </div>

          {/* Desktop Navigation Links */}
          <nav className="hidden lg:flex items-center gap-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive =
                currentPath === item.path ||
                (item.path !== '/' && currentPath.startsWith(item.path));

              if (item.isAction) {
                return (
                  <button
                    key={item.path}
                    id={`nav-link-${item.label.toLowerCase().replace(/\s+/g, '-')}`}
                    onClick={() => onNavigate(item.path)}
                    className={`flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-bold transition-all ${
                      isActive
                        ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/40 ring-1 ring-indigo-400'
                        : 'bg-indigo-600/90 text-white hover:bg-indigo-500 shadow-sm'
                    }`}
                  >
                    <PlusCircle className="h-3.5 w-3.5" />
                    {item.label}
                  </button>
                );
              }

              return (
                <button
                  key={item.path}
                  id={`nav-link-${item.label.toLowerCase().replace(/\s+/g, '-')}`}
                  onClick={() => onNavigate(item.path)}
                  className={`flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors ${
                    isActive
                      ? 'bg-indigo-600 text-white shadow-xs font-semibold'
                      : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                  }`}
                >
                  <Icon className={`h-3.5 w-3.5 ${isActive ? 'text-white' : 'text-slate-400'}`} />
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Right Section: Notification Center & Persona Avatar */}
          <div className="flex items-center gap-2 sm:gap-3">
            {/* Search Input (Hidden on Small Screens) */}
            <form onSubmit={handleSearchSubmit} className="hidden xl:block relative">
              <input
                type="text"
                placeholder="Search tickets..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="bg-slate-800 border border-slate-700/80 rounded-md text-xs px-3 py-1.5 pl-8 w-36 text-slate-200 placeholder:text-slate-500 focus:outline-none focus:ring-1 focus:ring-indigo-500 transition-all"
              />
              <Search className="h-3.5 w-3.5 text-slate-500 absolute left-2.5 top-2" />
            </form>

            {/* In-App Notifications Center */}
            <NotificationCenter onNavigateTicket={(tId) => onNavigate(`/tickets/${tId}`)} />

            {/* User Persona Chip with Modal Trigger */}
            <button
              onClick={() => setIsRoleModalOpen(true)}
              className="flex items-center gap-2 pl-2 border-l border-slate-800 cursor-pointer group text-left p-1 rounded-lg hover:bg-slate-800/60 transition-colors"
              title="Click to Switch User Persona or Inspect Permissions"
            >
              <div className="w-8 h-8 rounded-full bg-indigo-900/80 text-indigo-200 flex items-center justify-center font-bold text-xs border border-indigo-500/40 group-hover:border-indigo-400 transition-colors">
                {user?.name.charAt(0) || 'U'}
              </div>
              <div className="hidden sm:block">
                <div className="text-xs font-bold text-slate-200 leading-tight flex items-center gap-1">
                  <span>{user?.name || 'Public User'}</span>
                </div>
                <div className="flex items-center gap-1 mt-0.5">
                  <span
                    className={`text-[9px] font-bold px-1.5 py-0.2 rounded border ${getRoleBadgeStyle(
                      role
                    )}`}
                  >
                    {role}
                  </span>
                </div>
              </div>
            </button>

            {/* Mobile Menu Toggle Button */}
            <button
              onClick={() => setShowMobileMenu(!showMobileMenu)}
              className="lg:hidden rounded-lg p-2 text-slate-400 hover:bg-slate-800 hover:text-white transition-colors"
              aria-label="Toggle Navigation"
            >
              <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                {showMobileMenu ? (
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M6 18L18 6M6 6l12 12"
                  />
                ) : (
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M4 6h16M4 12h16M4 18h16"
                  />
                )}
              </svg>
            </button>
          </div>
        </div>

        {/* Mobile Navigation Drawer */}
        {showMobileMenu && (
          <div className="lg:hidden border-t border-slate-800 bg-slate-900 px-4 py-3 space-y-1 shadow-2xl animate-in fade-in duration-150">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = currentPath === item.path;
              return (
                <button
                  key={item.path}
                  onClick={() => {
                    onNavigate(item.path);
                    setShowMobileMenu(false);
                  }}
                  className={`flex w-full items-center gap-3 rounded-md px-3 py-2.5 text-xs font-medium ${
                    isActive
                      ? 'bg-indigo-600 text-white font-semibold'
                      : 'text-slate-300 hover:bg-slate-800'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  {item.label}
                </button>
              );
            })}
          </div>
        )}
      </header>

      {/* Role Switcher Dialog Modal */}
      <RoleSwitcherModal
        isOpen={isRoleModalOpen}
        onClose={() => setIsRoleModalOpen(false)}
      />
    </>
  );
};
