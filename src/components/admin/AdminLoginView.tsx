import React from 'react';
import { Lock, ShieldAlert, ShieldCheck, Globe, LogOut } from 'lucide-react';
import { SCHOOL_ASSETS } from '../../data/schoolData';
import { ToastBanner } from './AdminUi';

interface AdminLoginViewProps {
  loginMode: 'super' | 'college';
  setLoginMode: (mode: 'super' | 'college') => void;
  staffEmail: string;
  setStaffEmail: (val: string) => void;
  staffPassword: string;
  setStaffPassword: (val: string) => void;
  authLoading: boolean;
  statusBanner: { type: 'success' | 'error'; text: string } | null;
  onDismissBanner: () => void;
  onStaffLogin: (e: React.FormEvent) => void;
  onGoogleLogin: () => void;
  onBackToSite: () => void;
}

export function AdminLoginView({
  loginMode,
  setLoginMode,
  staffEmail,
  setStaffEmail,
  staffPassword,
  setStaffPassword,
  authLoading,
  statusBanner,
  onDismissBanner,
  onStaffLogin,
  onGoogleLogin,
  onBackToSite,
}: AdminLoginViewProps) {
  return (
    <div className="cb-admin-shell min-h-screen bg-[#F4F6FA] text-slate-900 flex flex-col">
      <header className="h-[60px] bg-[#0B1E3B] border-b border-white/10 px-4 sm:px-6 flex items-center justify-between gap-4">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="cb-crest-badge w-9 h-9 rounded-md p-0.5 border border-white/25 shrink-0 flex items-center justify-center">
            <img
              src={SCHOOL_ASSETS.logo}
              alt="Crownbridge International School Crest"
              referrerPolicy="no-referrer"
              className="w-full h-full object-contain"
            />
          </div>
          <span className="font-display font-bold text-sm sm:text-base text-white tracking-tight truncate">
            Crownbridge Admin
          </span>
        </div>

        <button
          type="button"
          onClick={onBackToSite}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[38px] text-xs font-semibold text-white bg-white/10 hover:bg-white/20 rounded-md transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Globe className="w-3.5 h-3.5" />
          <span>View Website</span>
        </button>
      </header>

      <main className="flex-1 flex items-center justify-center px-4 py-10">
        <div className="w-full max-w-md bg-white rounded-lg border border-slate-200 shadow-xs p-6 sm:p-8">
          <div className="text-center mb-6">
            <div className="cb-crest-badge w-14 h-14 rounded-lg p-1 border border-slate-200 mx-auto mb-3.5 flex items-center justify-center">
              <img
                src={SCHOOL_ASSETS.logo}
                alt="Crownbridge International School Crest"
                referrerPolicy="no-referrer"
                className="w-full h-full object-contain"
              />
            </div>
            <h1 className="font-display text-xl font-bold text-[#0B1E3B]">
              Administrator Sign In
            </h1>
            <p className="text-xs text-slate-500 mt-1">
              Crownbridge International School Management Console
            </p>
          </div>

          <div className="grid grid-cols-2 gap-1 p-1 bg-slate-100 rounded-md mb-5">
            <button
              type="button"
              onClick={() => setLoginMode('college')}
              className={`py-2 px-3 rounded text-xs font-semibold transition-colors duration-150 cursor-pointer ${
                loginMode === 'college'
                  ? 'bg-white text-[#0B1E3B] shadow-2xs'
                  : 'text-slate-600 hover:text-[#0B1E3B]'
              }`}
            >
              School Staff
            </button>
            <button
              type="button"
              onClick={() => setLoginMode('super')}
              className={`py-2 px-3 rounded text-xs font-semibold transition-colors duration-150 cursor-pointer ${
                loginMode === 'super'
                  ? 'bg-[#0B1E3B] text-white shadow-2xs'
                  : 'text-slate-600 hover:text-[#0B1E3B]'
              }`}
            >
              Super Admin
            </button>
          </div>

          {statusBanner && (
            <div className="mb-5">
              <ToastBanner banner={statusBanner} onDismiss={onDismissBanner} />
            </div>
          )}

          {loginMode === 'college' ? (
            <form onSubmit={onStaffLogin} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Staff User ID or Email
                </label>
                <input
                  type="text"
                  required
                  autoComplete="username"
                  value={staffEmail}
                  onChange={(e) => setStaffEmail(e.target.value)}
                  placeholder="Enter staff user ID or email"
                  className="w-full px-3.5 py-2.5 min-h-[42px] text-sm bg-white border border-slate-300 rounded-md focus:outline-none focus:border-[#0B1E3B] focus:ring-2 focus:ring-[#0B1E3B]/15"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Password
                </label>
                <input
                  type="password"
                  required
                  autoComplete="current-password"
                  value={staffPassword}
                  onChange={(e) => setStaffPassword(e.target.value)}
                  placeholder="Enter password"
                  className="w-full px-3.5 py-2.5 min-h-[42px] text-sm bg-white border border-slate-300 rounded-md focus:outline-none focus:border-[#0B1E3B] focus:ring-2 focus:ring-[#0B1E3B]/15"
                />
              </div>

              <button
                type="submit"
                disabled={authLoading}
                className="w-full py-2.5 px-4 min-h-[44px] bg-[#C27803] hover:bg-[#A36302] text-white text-xs font-semibold rounded-md transition-colors duration-150 cursor-pointer disabled:opacity-50"
              >
                {authLoading ? 'Verifying Access...' : 'Sign In to Dashboard'}
              </button>

              <div className="pt-2 flex items-center justify-center gap-1.5 text-[11px] text-slate-500">
                <ShieldCheck className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                <span>Sessions automatically lock after 20 minutes of inactivity.</span>
              </div>
            </form>
          ) : (
            <div className="space-y-4">
              <div className="p-3.5 rounded-md bg-slate-50 border border-slate-200 text-xs text-slate-600 leading-relaxed">
                Sign in with your authorized Master Administrator Google account for full CMS, user role, and system access.
              </div>

              <button
                type="button"
                onClick={onGoogleLogin}
                disabled={authLoading}
                className="w-full py-3 px-4 min-h-[44px] bg-[#C27803] hover:bg-[#A36302] text-white text-xs font-semibold rounded-md transition-colors duration-150 flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
              >
                <Lock className="w-4 h-4" />
                <span>{authLoading ? 'Authorizing Google...' : 'Sign In with Google Account'}</span>
              </button>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

interface AdminAccessDeniedProps {
  onBackToSite: () => void;
  onLogout: () => void;
}

export function AdminAccessDeniedView({
  onBackToSite,
  onLogout,
}: AdminAccessDeniedProps) {
  return (
    <div className="cb-admin-shell min-h-screen bg-[#F4F6FA] text-slate-900 flex flex-col">
      <header className="h-[60px] bg-[#0B1E3B] border-b border-white/10 px-4 sm:px-6 flex items-center justify-between gap-4">
        <button
          type="button"
          onClick={onBackToSite}
          className="font-display font-bold text-sm sm:text-base text-white cursor-pointer"
        >
          Crownbridge Admin
        </button>
        <button
          type="button"
          onClick={onLogout}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-white/10 hover:bg-white/20 rounded-md cursor-pointer"
        >
          <LogOut className="w-3.5 h-3.5" />
          <span>Logout</span>
        </button>
      </header>

      <main className="flex-1 flex items-center justify-center p-6">
        <div className="max-w-md w-full bg-white rounded-lg border border-slate-200 shadow-xs p-8 text-center space-y-4">
          <div className="w-11 h-11 rounded-lg bg-red-50 border border-red-200 text-red-700 flex items-center justify-center mx-auto">
            <ShieldAlert className="w-5 h-5" />
          </div>
          <h1 className="font-display text-lg font-bold text-[#0B1E3B]">
            Access Restricted
          </h1>
          <p className="text-xs text-slate-600 leading-relaxed">
            Your signed-in account does not have authorized administrative permissions for Crownbridge CMS. Contact the Super Administrator to enable access.
          </p>
          <div className="pt-2 flex gap-2.5">
            <button
              type="button"
              onClick={onBackToSite}
              className="flex-1 py-2.5 min-h-[42px] rounded-md border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold cursor-pointer"
            >
              View Website
            </button>
            <button
              type="button"
              onClick={onLogout}
              className="flex-1 py-2.5 min-h-[42px] rounded-md bg-[#0B1E3B] hover:bg-[#14305C] text-white text-xs font-semibold cursor-pointer"
            >
              Logout
            </button>
          </div>
        </div>
      </main>
    </div>
  );
}
