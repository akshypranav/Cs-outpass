import React, { useState, useEffect, useMemo } from 'react';
import { authenticateUser } from '../services/auth';
import { UserSession } from '../types';
import { SCHOOL_CONFIG } from '../data/initialData';
import { ALL_STUDENTS, CLASS_CONFIGS, CLASS_TEACHERS, StudentRecord } from '../data/studentsData';
import { Lock, User, Eye, EyeOff, ShieldAlert, School, Info, Check, X, GraduationCap, Search, Sparkles } from 'lucide-react';
import { CSAcademyLogo } from './CSAcademyLogo';

interface LoginModalProps {
  isOpen: boolean;
  onLoginSuccess: (session: UserSession) => void;
  currentSession: UserSession | null;
  onClose?: () => void;
}

export const LoginModal: React.FC<LoginModalProps> = ({
  isOpen,
  onLoginSuccess,
  currentSession,
  onClose
}) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [showConfidentialHint, setShowConfidentialHint] = useState(false);
  const [showRosterBrowser, setShowRosterBrowser] = useState(false);
  const [browserSection, setBrowserSection] = useState('XI-A');

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && onClose) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  // Live student auto-complete suggestions
  const studentSuggestions = useMemo(() => {
    const q = username.trim().toLowerCase();
    if (q.length < 2) return [];
    return ALL_STUDENTS.filter(s => 
      s.name.toLowerCase().includes(q) ||
      s.classSection.toLowerCase().includes(q)
    ).slice(0, 5);
  }, [username]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    setTimeout(() => {
      const result = authenticateUser(username, password);
      if (result.success && result.session) {
        onLoginSuccess(result.session);
        setUsername('');
        setPassword('');
      } else {
        setError(result.message || 'Invalid username or password. Access denied.');
      }
      setLoading(false);
    }, 250);
  };

  const selectStudent = (student: StudentRecord) => {
    setUsername(student.name);
    setPassword('csacademy');
    setError(null);
    setShowRosterBrowser(false);
  };

  const fillQuickRole = (user: string, pass: string) => {
    setUsername(user);
    setPassword(pass);
    setError(null);
  };

  const rosterStudents = ALL_STUDENTS.filter(s => s.classSection === browserSection);

  return (
    <div
      id="login-modal-overlay"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-zinc-950/70 backdrop-blur-sm overflow-y-auto"
      onClick={e => {
        if (e.target === e.currentTarget && onClose) onClose();
      }}
    >
      <div
        id="login-card"
        className="w-full max-w-lg bg-white rounded-2xl shadow-2xl border border-zinc-200 overflow-hidden relative max-h-[92vh] flex flex-col"
      >
        {/* Top Institutional Header */}
        <div className="bg-zinc-900 px-6 py-5 text-white text-center relative shrink-0">
          {onClose && (
            <button
              onClick={onClose}
              id="close-login-modal-btn"
              className="absolute top-4 right-4 p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-zinc-800 transition-colors"
              aria-label="Close dialog"
            >
              <X className="w-5 h-5" />
            </button>
          )}
          <div className="flex justify-center mb-2.5">
            <CSAcademyLogo size="lg" />
          </div>
          <h2 className="text-lg font-bold tracking-tight text-white font-serif">
            {SCHOOL_CONFIG.name}
          </h2>
          <p className="text-xs font-semibold text-emerald-400 tracking-wider uppercase mt-0.5">
            Grade 11 (XI) Student & Staff Portal
          </p>
          <p className="text-[11px] text-zinc-400 mt-0.5">
            Erode Campus • Student Early Campus Leave & Parent Arrival System
          </p>
        </div>

        {/* Student Default Login Banner */}
        <div className="px-5 py-3 bg-emerald-50 border-b border-emerald-200 text-xs text-emerald-950 flex items-start gap-2.5 shrink-0">
          <GraduationCap className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
          <div>
            <span className="font-bold text-emerald-900 block">Student Login Instructions:</span>
            <span>Enter your <strong>Full Name</strong> as Username and default password <code className="font-mono bg-emerald-200/80 px-1 py-0.5 rounded font-bold text-emerald-950">csacademy</code> to view your Class & Class Teacher.</span>
          </div>
        </div>

        {/* Security & Access Bar */}
        <div className="px-5 py-2 bg-zinc-50 border-b border-zinc-100 flex items-center justify-between text-xs text-zinc-500 shrink-0">
          <button
            type="button"
            onClick={() => setShowRosterBrowser(!showRosterBrowser)}
            className="text-[11px] text-emerald-700 hover:text-emerald-800 font-semibold flex items-center gap-1 cursor-pointer"
          >
            <Search className="w-3 h-3" />
            {showRosterBrowser ? 'Close Student Roster' : 'Browse Grade 11 Student Roster (XI-A to XI-H)'}
          </button>
          <button
            type="button"
            onClick={() => setShowConfidentialHint(!showConfidentialHint)}
            className="text-[11px] text-zinc-600 hover:text-emerald-700 underline font-medium flex items-center gap-1 cursor-pointer"
          >
            <Info className="w-3 h-3" />
            {showConfidentialHint ? 'Hide Quick Logins' : 'Teacher & Staff Logins'}
          </button>
        </div>

        {/* Scrollable Middle Container */}
        <div className="overflow-y-auto flex-1">
          {/* Quick Roster Browser Drawer */}
          {showRosterBrowser && (
            <div className="p-4 bg-zinc-50 border-b border-zinc-200 text-xs animate-in fade-in duration-150">
              <div className="flex items-center justify-between mb-2">
                <span className="font-bold text-zinc-800">Select Section:</span>
                <span className="text-[11px] text-zinc-500">Tap any student to auto-fill</span>
              </div>
              <div className="flex flex-wrap gap-1.5 mb-3">
                {CLASS_CONFIGS.map(cfg => (
                  <button
                    key={cfg.section}
                    type="button"
                    onClick={() => setBrowserSection(cfg.section)}
                    className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-colors ${
                      browserSection === cfg.section
                        ? 'bg-zinc-900 text-white'
                        : 'bg-white border border-zinc-200 text-zinc-700 hover:bg-zinc-100'
                    }`}
                  >
                    {cfg.display} ({cfg.teacher})
                  </button>
                ))}
              </div>

              <div className="p-2 bg-white rounded-xl border border-zinc-200 max-h-44 overflow-y-auto divide-y divide-zinc-100">
                <div className="text-[11px] font-semibold text-zinc-400 px-2 py-1 uppercase tracking-wider">
                  Students in {browserSection} ({rosterStudents.length}) • Class Teacher: {CLASS_TEACHERS[browserSection]}
                </div>
                {rosterStudents.map(st => (
                  <button
                    key={st.name}
                    type="button"
                    onClick={() => selectStudent(st)}
                    className="w-full text-left px-2 py-1.5 hover:bg-emerald-50 rounded-md transition-colors flex items-center justify-between text-xs text-zinc-800"
                  >
                    <span className="font-medium">{st.name}</span>
                    <span className="text-[10px] text-emerald-700 font-bold bg-emerald-100/80 px-1.5 py-0.5 rounded">
                      Select
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Quick Logins Drawer */}
          {showConfidentialHint && (
            <div className="p-4 bg-amber-50/70 border-b border-amber-200/70 text-xs text-amber-900 animate-in fade-in duration-200">
              <div className="font-semibold text-amber-950 mb-2 flex items-center gap-1.5">
                <ShieldAlert className="w-4 h-4 text-amber-700" />
                Staff & Quick Access Accounts
              </div>
              <div className="space-y-1.5 text-[11px]">
                <div className="flex items-center justify-between p-1.5 bg-white/80 rounded border border-amber-200/60">
                  <div>
                    <span className="font-semibold text-zinc-900">Grade 11 Head (Mr. Srikanth):</span> user: <code className="font-mono bg-amber-100 px-1 py-0.5 rounded">level incharge</code> | pass: <code className="font-mono bg-amber-100 px-1 py-0.5 rounded">incharge123</code>
                  </div>
                  <button
                    type="button"
                    onClick={() => fillQuickRole('level incharge', 'incharge123')}
                    className="px-2 py-0.5 rounded bg-amber-200 hover:bg-amber-300 text-amber-950 font-bold text-[10px]"
                  >
                    Apply
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 pt-1">
                  {CLASS_CONFIGS.map(cfg => (
                    <div key={cfg.section} className="flex items-center justify-between p-1.5 bg-white/80 rounded border border-amber-200/60">
                      <div className="truncate pr-1">
                        <span className="font-semibold text-zinc-900">{cfg.display}:</span> {cfg.teacher}
                      </div>
                      <button
                        type="button"
                        onClick={() => fillQuickRole(cfg.section.toLowerCase(), 'teacher123')}
                        className="shrink-0 px-2 py-0.5 rounded bg-amber-200 hover:bg-amber-300 text-amber-950 font-bold text-[10px]"
                      >
                        Apply
                      </button>
                    </div>
                  ))}
                </div>

                <div className="flex items-center justify-between p-1.5 bg-white/80 rounded border border-amber-200/60">
                  <div>
                    <span className="font-semibold text-zinc-900">Parent Demo Account:</span> user: <code className="font-mono bg-amber-100 px-1 py-0.5 rounded">parent@cs</code> | pass: <code className="font-mono bg-amber-100 px-1 py-0.5 rounded">parent123</code>
                  </div>
                  <button
                    type="button"
                    onClick={() => fillQuickRole('parent@cs', 'parent123')}
                    className="px-2 py-0.5 rounded bg-amber-200 hover:bg-amber-300 text-amber-950 font-bold text-[10px]"
                  >
                    Apply
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Login Form */}
          <form onSubmit={handleSubmit} className="p-5 space-y-3.5">
            {error && (
              <div
                id="login-error-alert"
                className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-800 flex items-start gap-2 animate-in fade-in duration-200"
              >
                <ShieldAlert className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            <div>
              <label htmlFor="login-username" className="block text-xs font-semibold text-zinc-700 uppercase tracking-wider mb-1">
                Student Name / Username
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-zinc-400">
                  <User className="w-4 h-4" />
                </div>
                <input
                  id="login-username"
                  type="text"
                  value={username}
                  onChange={e => setUsername(e.target.value)}
                  placeholder="e.g. AADHITYA A I, xi-a, level incharge"
                  required
                  autoFocus
                  autoComplete="off"
                  className="w-full pl-9.5 pr-3 py-2.5 bg-zinc-50 border border-zinc-300 rounded-xl text-sm text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600 transition-colors"
                />
              </div>

              {/* Student Auto-Complete suggestions dropdown */}
              {studentSuggestions.length > 0 && (
                <div className="mt-1.5 p-1.5 bg-white rounded-xl border border-emerald-200 shadow-md divide-y divide-zinc-100">
                  <div className="text-[10px] font-bold text-emerald-800 px-2 py-1 uppercase tracking-wider">
                    Matching Students in Roster
                  </div>
                  {studentSuggestions.map(s => (
                    <button
                      key={s.name}
                      type="button"
                      onClick={() => selectStudent(s)}
                      className="w-full text-left px-2.5 py-1.5 hover:bg-emerald-50 rounded-lg transition-colors flex items-center justify-between text-xs"
                    >
                      <div>
                        <span className="font-bold text-zinc-900 block">{s.name}</span>
                        <span className="text-[11px] text-zinc-500">
                          Class: <strong>{s.classSection}</strong> • Class Teacher: <strong>{s.classTeacher}</strong>
                        </span>
                      </div>
                      <span className="text-[10px] text-emerald-700 font-bold bg-emerald-100 px-2 py-0.5 rounded-full">
                        Sign in as this student
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <label htmlFor="login-password" className="block text-xs font-semibold text-zinc-700 uppercase tracking-wider">
                  Password
                </label>
                <span className="text-[11px] text-zinc-400 font-medium">Default: csacademy</span>
              </div>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-zinc-400">
                  <Lock className="w-4 h-4" />
                </div>
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  placeholder="e.g. csacademy"
                  required
                  className="w-full pl-9.5 pr-10 py-2.5 bg-zinc-50 border border-zinc-300 rounded-xl text-sm text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600 transition-colors"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 pr-3 flex items-center text-zinc-400 hover:text-zinc-600"
                  tabIndex={-1}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              id="login-submit-btn"
              disabled={loading}
              className="w-full py-2.5 px-4 bg-zinc-900 hover:bg-zinc-800 text-white font-semibold text-sm rounded-xl shadow-sm hover:shadow transition-all disabled:opacity-50 flex items-center justify-center gap-2 cursor-pointer mt-2"
            >
              {loading ? (
                <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <>
                  <Check className="w-4 h-4 text-emerald-400" />
                  <span>Sign In to Student & Outpass Portal</span>
                </>
              )}
            </button>

            {currentSession && onClose && (
              <button
                type="button"
                onClick={onClose}
                className="w-full py-1 text-xs font-medium text-zinc-500 hover:text-zinc-700 text-center"
              >
                Continue as currently logged in ({currentSession.name})
              </button>
            )}
          </form>
        </div>

        {/* Footer */}
        <div className="px-5 py-2.5 bg-zinc-50 border-t border-zinc-100 text-center shrink-0">
          <p className="text-[11px] text-zinc-500">
            CS Academy, Erode • Campus Security & Student Safety Network • Academic Year {SCHOOL_CONFIG.academicYear}
          </p>
        </div>
      </div>
    </div>
  );
};
