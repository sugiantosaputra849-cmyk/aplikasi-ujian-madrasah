'use client';

import React from 'react';
import { ShieldAlert, LogOut, User, Sparkles, Volume2, Lock } from 'lucide-react';
import { AppSession } from '@/lib/types';
import { playCheatingWarningSound } from '@/lib/sound';

interface NavbarProps {
  session: AppSession | null;
  onLogout: () => void;
  onTestSound?: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ session, onLogout }) => {
  return (
    <header className="sticky top-0 z-40 bg-gradient-to-r from-red-700 via-red-600 to-red-800 text-white shadow-md border-b border-red-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        {/* Brand & Logo */}
        <div className="flex items-center space-x-3">
          <div className="bg-white text-red-600 p-2 rounded-xl shadow-inner font-bold flex items-center justify-center">
            <ShieldAlert className="w-6 h-6 animate-pulse" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <h1 className="text-lg sm:text-xl font-extrabold tracking-tight text-white drop-shadow-sm">
                PORTAL UJIAN
              </h1>
              <span className="bg-white text-red-700 text-xs px-2 py-0.5 rounded-full font-black uppercase tracking-wider shadow-sm">
                ANTI NYONTEK
              </span>
            </div>
            <p className="text-xs text-red-100 hidden sm:block">
              Sistem Pengawasan Ujian Digital Real-Time & Auto Lock
            </p>
          </div>
        </div>

        {/* User Session Info & Action Buttons */}
        {session ? (
          <div className="flex items-center space-x-2 sm:space-x-4">
            {/* Audio Test Trigger */}
            <button
              onClick={() => playCheatingWarningSound(1)}
              title="Tes Suara Peringatan"
              className="hidden sm:flex items-center space-x-1.5 text-xs bg-red-800/80 hover:bg-red-900 text-white px-2.5 py-1.5 rounded-lg border border-red-500/30 transition-all"
            >
              <Volume2 className="w-3.5 h-3.5 text-amber-300" />
              <span>Tes Audio</span>
            </button>

            {/* Session Badge */}
            <div className="flex items-center space-x-2 bg-red-900/60 px-3 py-1.5 rounded-xl border border-red-500/30 text-xs sm:text-sm">
              <User className="w-4 h-4 text-red-200" />
              <div className="text-left">
                <span className="font-semibold block leading-none">{session.user.name}</span>
                <span className="text-[10px] text-red-200 capitalize">
                  Role: {session.role === 'admin' ? 'Administrator' : `Siswa (${session.user.className || 'Kelas'})`}
                </span>
              </div>
            </div>

            {/* Logout Button */}
            <button
              onClick={onLogout}
              className="flex items-center space-x-1.5 bg-white text-red-700 hover:bg-red-50 px-3 py-1.5 rounded-xl text-xs sm:text-sm font-bold shadow-sm transition-all transform active:scale-95"
            >
              <LogOut className="w-4 h-4" />
              <span className="hidden sm:inline">Keluar</span>
            </button>
          </div>
        ) : (
          <div className="flex items-center space-x-2 text-xs sm:text-sm text-red-100 bg-red-800/60 px-3 py-1 rounded-lg border border-red-500/30">
            <Lock className="w-3.5 h-3.5 text-amber-300" />
            <span>Mode Tamu / Belum Login</span>
          </div>
        )}
      </div>
    </header>
  );
};
