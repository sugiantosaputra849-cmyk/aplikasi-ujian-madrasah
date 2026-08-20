'use client';

import React, { useState } from 'react';
import { KeyRound, Lock, User, CheckCircle2, ShieldCheck } from 'lucide-react';
import { AdminCredentials } from '@/lib/types';

interface AdminAccountSettingsProps {
  admin: AdminCredentials;
  onUpdateCredentials: (newCreds: AdminCredentials) => void;
}

export const AdminAccountSettings: React.FC<AdminAccountSettingsProps> = ({
  admin,
  onUpdateCredentials,
}) => {
  const [username, setUsername] = useState(admin.username);
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    if (!username.trim()) {
      setErrorMsg('Username admin tidak boleh kosong.');
      return;
    }

    if (newPassword && newPassword !== confirmPassword) {
      setErrorMsg('Konfirmasi password baru tidak cocok.');
      return;
    }

    const updated: AdminCredentials = {
      username: username.trim(),
      password: newPassword.trim() ? newPassword.trim() : admin.password,
      lastUpdated: new Date().toISOString(),
    };

    onUpdateCredentials(updated);
    setNewPassword('');
    setConfirmPassword('');
    setSuccessMsg('Username dan Password Admin berhasil diperbarui!');
    setTimeout(() => setSuccessMsg(''), 5000);
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      {/* Header Banner */}
      <div className="bg-white p-5 rounded-2xl border border-zinc-200 shadow-sm">
        <h2 className="text-xl font-extrabold text-zinc-900 flex items-center space-x-2">
          <ShieldCheck className="w-6 h-6 text-red-600" />
          <span>Pengaturan Akun & Kredensial Admin</span>
        </h2>
        <p className="text-xs text-zinc-500 mt-1">
          Ubah username dan password login Administrator portal ujian di sini.
        </p>
      </div>

      {successMsg && (
        <div className="p-4 bg-emerald-50 border border-emerald-300 text-emerald-800 text-xs font-bold rounded-xl flex items-center space-x-2 animate-fadeIn">
          <CheckCircle2 className="w-5 h-5 text-emerald-600 flex-shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      {errorMsg && (
        <div className="p-4 bg-red-50 border border-red-300 text-red-800 text-xs font-bold rounded-xl">
          {errorMsg}
        </div>
      )}

      <form onSubmit={handleSubmit} className="bg-white p-6 rounded-2xl border border-zinc-200 shadow-sm space-y-4">
        <div>
          <label className="block text-xs font-extrabold text-zinc-700 uppercase tracking-wider mb-1">
            Username Admin Sekarang:
          </label>
          <div className="relative">
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 text-xs sm:text-sm bg-zinc-50 border border-zinc-300 rounded-xl focus:ring-2 focus:ring-red-600 focus:bg-white text-zinc-900 font-bold"
              required
            />
            <User className="w-4 h-4 text-zinc-400 absolute left-3 top-3" />
          </div>
        </div>

        <div className="pt-2 border-t border-zinc-100">
          <label className="block text-xs font-extrabold text-zinc-700 uppercase tracking-wider mb-1">
            Password Baru (Kosongkan jika tidak diubah):
          </label>
          <div className="relative">
            <input
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="Masukkan password admin baru..."
              className="w-full pl-10 pr-4 py-2.5 text-xs sm:text-sm bg-zinc-50 border border-zinc-300 rounded-xl focus:ring-2 focus:ring-red-600 focus:bg-white text-zinc-900"
            />
            <Lock className="w-4 h-4 text-zinc-400 absolute left-3 top-3" />
          </div>
        </div>

        <div>
          <label className="block text-xs font-extrabold text-zinc-700 uppercase tracking-wider mb-1">
            Konfirmasi Password Baru:
          </label>
          <div className="relative">
            <input
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Ketik ulang password baru..."
              className="w-full pl-10 pr-4 py-2.5 text-xs sm:text-sm bg-zinc-50 border border-zinc-300 rounded-xl focus:ring-2 focus:ring-red-600 focus:bg-white text-zinc-900"
            />
            <KeyRound className="w-4 h-4 text-zinc-400 absolute left-3 top-3" />
          </div>
        </div>

        <button
          type="submit"
          className="w-full py-3 bg-red-600 hover:bg-red-700 text-white font-extrabold text-xs rounded-xl shadow-md transition-all active:scale-95 flex items-center justify-center space-x-1.5"
        >
          <ShieldCheck className="w-4 h-4" />
          <span>SIMPAN PERUBAHAN AKUN ADMIN</span>
        </button>
      </form>
    </div>
  );
};
