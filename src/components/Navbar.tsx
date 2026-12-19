import React from 'react';
import { UserSession, OutpassRequest } from '../types';
import { SCHOOL_CONFIG } from '../data/initialData';
import { School, LogOut, UserCheck, ShieldCheck, User, RefreshCw, Bell, GraduationCap } from 'lucide-react';
import { CSAcademyLogo } from './CSAcademyLogo';

interface NavbarProps {
  session: UserSession | null;
  onOpenLogin: () => void;
  onLogout: () => void;
  arrivedCount: number;
  onResetData: () => void;
  onShowArrivedModal?: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  session,
  onOpenLogin,
  onLogout,
  arrivedCount,
  onResetData,
  onShowArrivedModal
}) => {
  const getRoleConfig = () => {
    switch (session?.role) {
      case 'student':
        return {
          title: `Student (${session.assignedSection || 'XI'})`,
          bg: 'bg-emerald-50 text-emerald-800 border-emerald-200',
          icon: GraduationCap
        };
      case 'parent':
        return {
          title: 'Parent / Guardian',
          bg: 'bg-teal-50 text-teal-800 border-teal-200',
          icon: User
        };
      case 'teacher':
        return {
          title: `Class Teacher (${session.assignedSection || 'XI-A'})`,
          bg: 'bg-amber-50 text-amber-800 border-amber-200',
          icon: UserCheck
        };
      case 'incharge':
        return {
          title: `Level In-Charge (${session.assignedGrade || 'Grade 11'})`,
          bg: 'bg-indigo-50 text-indigo-800 border-indigo-200',
          icon: ShieldCheck
        };
      default:
        return {
          title: 'Guest',
          bg: 'bg-zinc-100 text-zinc-700 border-zinc-200',
          icon: User
        };
    }
  };

  const roleConfig = getRoleConfig();
  const RoleIcon = roleConfig.icon;

  return (
    <header id="main-header" className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-zinc-200 shadow-2xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        {/* Logo & School Branding */}
        <div className="flex items-center gap-3">
          <CSAcademyLogo size="md" />
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-base sm:text-lg font-bold text-zinc-900 tracking-tight leading-none font-serif">
                {SCHOOL_CONFIG.name}
              </h1>
              <span className="px-2 py-0.5 rounded-md bg-emerald-600 text-white text-[10px] font-bold uppercase tracking-wider">
                Outpass
              </span>
            </div>
            <p className="text-[11px] text-zinc-500 font-medium mt-0.5">
              Erode Campus • Grade 11 (XI) Outpass & Handover Portal
            </p>
          </div>
        </div>

        {/* User Role Badge & Actions */}
        <div className="flex items-center gap-2 sm:gap-3">
          {/* Active Gate Arrival Pill (Staff only) */}
          {arrivedCount > 0 && (session?.role === 'teacher' || session?.role === 'incharge') && (
            <button
              onClick={onShowArrivedModal}
              id="gate-arrivals-badge-btn"
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-sky-50 text-sky-800 border border-sky-200 text-xs font-semibold hover:bg-sky-100 transition-colors cursor-pointer animate-pulse"
              title={`${arrivedCount} parent(s) waiting at campus gate`}
            >
              <Bell className="w-3.5 h-3.5 text-sky-600" />
              <span className="hidden sm:inline">Gate Arrivals:</span>
              <span className="w-5 h-5 rounded-full bg-sky-600 text-white text-[11px] flex items-center justify-center font-bold">
                {arrivedCount}
              </span>
            </button>
          )}

          {session ? (
            <div className="flex items-center gap-2">
              <div className="hidden md:flex flex-col text-right">
                <span className="text-xs font-bold text-zinc-900 leading-tight">
                  {session.role === 'student'
                    ? session.studentName || session.name
                    : session.role === 'parent'
                    ? 'Welcome'
                    : session.name}
                </span>
                <span className="text-[11px] text-zinc-500 font-medium truncate max-w-[200px]">
                  {session.role === 'student' && session.classTeacher
                    ? `CT: ${session.classTeacher}`
                    : session.username}
                </span>
              </div>

              {/* Role Pill */}
              <div className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-xs font-semibold ${roleConfig.bg}`}>
                <RoleIcon className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">{roleConfig.title}</span>
                <span className="sm:hidden">{session.role.toUpperCase()}</span>
              </div>

              {/* Switch Role / Login Dialog Button */}
              <button
                onClick={onOpenLogin}
                id="switch-role-btn"
                className="px-2.5 py-1.5 rounded-lg bg-zinc-100 hover:bg-zinc-200 text-zinc-700 text-xs font-medium transition-colors"
                title="Switch account / role"
              >
                Switch Role
              </button>

              {/* Logout Button */}
              <button
                onClick={onLogout}
                id="logout-btn"
                className="p-1.5 rounded-lg text-zinc-400 hover:text-rose-600 hover:bg-rose-50 transition-colors"
                title="Sign out of portal"
                aria-label="Logout"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <button
              onClick={onOpenLogin}
              id="login-nav-btn"
              className="px-4 py-2 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-white text-xs font-semibold shadow-xs transition-colors cursor-pointer"
            >
              Sign In
            </button>
          )}

          {/* Reset Demo Data subtle button */}
          <button
            onClick={onResetData}
            id="reset-demo-btn"
            title="Reset system demo state"
            className="p-1.5 rounded-lg text-zinc-400 hover:text-zinc-600 hover:bg-zinc-100 transition-colors"
            aria-label="Reset demo state"
          >
            <RefreshCw className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </header>
  );
};
