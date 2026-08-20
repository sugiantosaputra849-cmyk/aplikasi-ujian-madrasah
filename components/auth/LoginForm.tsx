'use client';

import React, { useState } from 'react';
import { ShieldCheck, UserCheck, Lock, ShieldAlert, AlertTriangle, KeyRound, Info, Volume2 } from 'lucide-react';
import { AppSession, UserRole } from '@/lib/types';
import { StorageData } from '@/lib/storage';
import { playCheatingWarningSound } from '@/lib/sound';

interface LoginFormProps {
  data: StorageData;
  onLoginSuccess: (session: AppSession) => void;
}

export const LoginForm: React.FC<LoginFormProps> = ({ data, onLoginSuccess }) => {
  const [role, setRole] = useState<UserRole>('siswa');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [blockedNotice, setBlockedNotice] = useState<string | null>(null);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');
    setBlockedNotice(null);

    const inputUser = username.trim();
    const inputPass = password.trim();

    if (!inputUser || !inputPass) {
      setErrorMessage('Username dan password wajib diisi.');
      return;
    }

    if (role === 'admin') {
      if (inputUser === data.admin.username && inputPass === data.admin.password) {
        onLoginSuccess({
          role: 'admin',
          user: {
            id: 'admin-root',
            username: data.admin.username,
            name: 'Administrator Ujian',
          },
        });
      } else {
        setErrorMessage('Username atau Password Admin salah!');
      }
    } else {
      // Siswa login
      const student = data.students.find((s) => s.username.toLowerCase() === inputUser.toLowerCase());

      if (!student) {
        setErrorMessage('Akun siswa tidak ditemukan. Periksa kembali username Anda.');
        return;
      }

      if (student.password !== inputPass) {
        setErrorMessage('Password siswa salah! Password default adalah siswa123');
        return;
      }

      if (student.isBlocked || student.violationCount >= 2) {
        setBlockedNotice(`AKUN DIBLOKIR: ${student.name} telah melakukan pelanggaran kecurangan sebanyak ${student.violationCount} kali.`);
        playCheatingWarningSound(2);
        return;
      }

      onLoginSuccess({
        role: 'siswa',
        user: {
          id: student.id,
          username: student.username,
          name: student.name,
          classId: student.classId,
          className: student.className,
        },
      });
    }
  };

  // Demo autofill shortcut
  const handleQuickFill = (type: 'admin' | 'siswa') => {
    if (type === 'admin') {
      setRole('admin');
      setUsername(data.admin.username);
      setPassword(data.admin.password);
    } else {
      setRole('siswa');
      const firstStudent = data.students[0];
      if (firstStudent) {
        setUsername(firstStudent.username);
        setPassword(firstStudent.password);
      } else {
        setUsername('ahmad.xipa1');
        setPassword('siswa123');
      }
    }
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center p-4 bg-zinc-50 relative overflow-hidden">
      {/* Background Decorative Pattern */}
      <div className="absolute top-0 left-0 right-0 h-64 bg-gradient-to-b from-red-600 via-red-500 to-transparent opacity-90 -z-0"></div>
      
      <div className="w-full max-w-md bg-white rounded-2xl shadow-xl border border-red-100 overflow-hidden relative z-10 my-8">
        {/* Card Header */}
        <div className="bg-gradient-to-r from-red-700 to-red-600 p-6 text-white text-center relative">
          <div className="inline-flex p-3 bg-white/10 rounded-2xl backdrop-blur-sm mb-3 border border-white/20">
            <ShieldCheck className="w-8 h-8 text-white" />
          </div>
          <h2 className="text-2xl font-black tracking-tight">MASUK PORTAL UJIAN</h2>
          <p className="text-xs text-red-100 mt-1">
            Silahkan masuk sesuai peran Anda untuk mengakses ujian
          </p>
        </div>

        {/* Role Switcher Tabs */}
        <div className="flex border-b border-zinc-200 bg-zinc-100/80 p-1.5 gap-1.5">
          <button
            type="button"
            onClick={() => {
              setRole('siswa');
              setErrorMessage('');
              setBlockedNotice(null);
            }}
            className={`flex-1 py-2.5 px-3 text-xs sm:text-sm font-bold rounded-xl flex items-center justify-center space-x-2 transition-all ${
              role === 'siswa'
                ? 'bg-red-600 text-white shadow-md'
                : 'text-zinc-600 hover:text-red-700 hover:bg-zinc-200/60'
            }`}
          >
            <UserCheck className="w-4 h-4" />
            <span>Login Siswa</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setRole('admin');
              setErrorMessage('');
              setBlockedNotice(null);
            }}
            className={`flex-1 py-2.5 px-3 text-xs sm:text-sm font-bold rounded-xl flex items-center justify-center space-x-2 transition-all ${
              role === 'admin'
                ? 'bg-red-600 text-white shadow-md'
                : 'text-zinc-600 hover:text-red-700 hover:bg-zinc-200/60'
            }`}
          >
            <ShieldAlert className="w-4 h-4" />
            <span>Login Admin</span>
          </button>
        </div>

        {/* Blocked Account Notice */}
        {blockedNotice && (
          <div className="m-4 p-4 bg-red-50 border-2 border-red-600 rounded-xl text-red-800 text-xs sm:text-sm animate-bounce">
            <div className="flex items-start space-x-3">
              <AlertTriangle className="w-6 h-6 text-red-600 flex-shrink-0 mt-0.5" />
              <div>
                <h4 className="font-extrabold text-red-700 text-sm uppercase">Peringatan Akses Ditolak</h4>
                <p className="mt-1 font-medium">{blockedNotice}</p>
                <div className="mt-3 flex items-center space-x-2">
                  <button
                    onClick={() => playCheatingWarningSound(2)}
                    className="inline-flex items-center space-x-1.5 bg-red-600 text-white text-xs px-3 py-1.5 rounded-lg font-bold hover:bg-red-700"
                  >
                    <Volume2 className="w-3.5 h-3.5" />
                    <span>Putar Peringatan Suara</span>
                  </button>
                </div>
                <p className="mt-2 text-[11px] text-zinc-600 italic">
                  Silahkan hubungi pengawas / admin sekolah untuk pembukaan blokir akun Anda.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Error Message */}
        {errorMessage && (
          <div className="m-4 p-3 bg-red-100 border-l-4 border-red-600 rounded-r-xl text-red-800 text-xs font-semibold flex items-center space-x-2">
            <AlertTriangle className="w-4 h-4 text-red-600 flex-shrink-0" />
            <span>{errorMessage}</span>
          </div>
        )}

        {/* Login Form */}
        <form onSubmit={handleLogin} className="p-6 space-y-4">
          <div>
            <label className="block text-xs font-extrabold text-zinc-700 uppercase tracking-wider mb-1.5">
              Username
            </label>
            <div className="relative">
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder={role === 'admin' ? 'Masukkan username admin' : 'Contoh: ahmad.xipa1'}
                className="w-full pl-10 pr-4 py-2.5 text-sm bg-zinc-50 border border-zinc-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-red-600 focus:bg-white text-zinc-900 transition-all"
                required
              />
              <KeyRound className="w-4 h-4 text-zinc-400 absolute left-3 top-3" />
            </div>
          </div>

          <div>
            <label className="block text-xs font-extrabold text-zinc-700 uppercase tracking-wider mb-1.5">
              Password
            </label>
            <div className="relative">
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={role === 'admin' ? 'Masukkan password admin' : 'Password default: siswa123'}
                className="w-full pl-10 pr-4 py-2.5 text-sm bg-zinc-50 border border-zinc-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-red-600 focus:bg-white text-zinc-900 transition-all"
                required
              />
              <Lock className="w-4 h-4 text-zinc-400 absolute left-3 top-3" />
            </div>
          </div>

          <button
            type="submit"
            className="w-full py-3 bg-gradient-to-r from-red-600 to-red-700 text-white rounded-xl font-extrabold text-sm shadow-md hover:from-red-700 hover:to-red-800 transition-all active:scale-[0.99] flex items-center justify-center space-x-2"
          >
            <ShieldCheck className="w-5 h-5" />
            <span>MASUK SEBAGAI {role.toUpperCase()}</span>
          </button>
        </form>

        {/* Quick Demo Shortcuts Panel */}
        <div className="px-6 py-4 bg-zinc-50 border-t border-zinc-200 text-xs text-zinc-600">
          <div className="flex items-center space-x-1.5 text-zinc-700 font-bold mb-2">
            <Info className="w-3.5 h-3.5 text-red-600" />
            <span>Akun Uji Coba Cepat (Demo):</span>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => handleQuickFill('admin')}
              className="text-left p-2 bg-white border border-zinc-200 hover:border-red-400 rounded-lg text-[11px] transition-all hover:bg-red-50/50"
            >
              <span className="font-bold text-red-700 block">👑 Admin Default</span>
              <span className="text-zinc-500 font-mono">admin / admin123</span>
            </button>
            <button
              type="button"
              onClick={() => handleQuickFill('siswa')}
              className="text-left p-2 bg-white border border-zinc-200 hover:border-red-400 rounded-lg text-[11px] transition-all hover:bg-red-50/50"
            >
              <span className="font-bold text-red-700 block">🎓 Siswa Default</span>
              <span className="text-zinc-500 font-mono">ahmad.xipa1 / siswa123</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
