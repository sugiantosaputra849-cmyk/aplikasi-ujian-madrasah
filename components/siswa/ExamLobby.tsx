'use client';

import React from 'react';
import { ShieldAlert, Maximize, AlertOctagon, Clock, BookOpen, Volume2 } from 'lucide-react';
import { ExamSettings, SubjectItem } from '@/lib/types';
import { playCheatingWarningSound } from '@/lib/sound';

interface ExamLobbyProps {
  exam: ExamSettings;
  subject: SubjectItem | undefined;
  questionCount: number;
  onStartExam: () => void;
  onCancel: () => void;
}

export const ExamLobby: React.FC<ExamLobbyProps> = ({
  exam,
  subject,
  questionCount,
  onStartExam,
  onCancel,
}) => {
  return (
    <div className="min-h-[calc(100vh-4rem)] bg-zinc-900 text-white flex items-center justify-center p-4">
      <div className="max-w-2xl w-full bg-zinc-800 rounded-3xl p-6 sm:p-8 border border-red-600/40 shadow-2xl space-y-6">
        {/* Header */}
        <div className="text-center space-y-2 border-b border-zinc-700 pb-6">
          <div className="inline-flex p-3 bg-red-600/20 text-red-500 rounded-2xl border border-red-600/30 mb-2">
            <ShieldAlert className="w-10 h-10 animate-pulse" />
          </div>
          <h2 className="text-2xl sm:text-3xl font-black text-white">{exam.title}</h2>
          <p className="text-xs text-red-400 font-bold uppercase tracking-wider">
            SISTEM UJIAN SUPER STRICT ANTI NYONTEK
          </p>
        </div>

        {/* Exam Info Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 bg-zinc-900/60 p-4 rounded-2xl border border-zinc-700/60">
          <div className="space-y-1">
            <span className="text-[10px] text-zinc-400 uppercase font-bold block">Mata Pelajaran</span>
            <span className="text-xs font-black text-white flex items-center space-x-1">
              <BookOpen className="w-3.5 h-3.5 text-red-500" />
              <span>{subject?.name || 'Mata Pelajaran'}</span>
            </span>
          </div>

          <div className="space-y-1">
            <span className="text-[10px] text-zinc-400 uppercase font-bold block">Durasi Pengerjaan</span>
            <span className="text-xs font-black text-amber-400 flex items-center space-x-1">
              <Clock className="w-3.5 h-3.5" />
              <span>{exam.durationMinutes} Menit</span>
            </span>
          </div>

          <div className="col-span-2 sm:col-span-1 space-y-1">
            <span className="text-[10px] text-zinc-400 uppercase font-bold block">Jumlah Soal</span>
            <span className="text-xs font-black text-emerald-400">{questionCount} Soal Pilihan Ganda</span>
          </div>
        </div>

        {/* Strict Anti-Cheating Rules List */}
        <div className="bg-red-950/50 border-2 border-red-600 rounded-2xl p-5 space-y-3">
          <div className="flex items-center space-x-2 text-red-400 font-black text-sm uppercase">
            <AlertOctagon className="w-5 h-5 text-red-500 flex-shrink-0" />
            <span>TATA TERTIB & ATURAN ANTI NYONTEK (WAJIB DIBACA)</span>
          </div>

          <ul className="text-xs text-red-100 space-y-2 font-medium list-disc pl-5">
            <li>
              <strong>Dilarang Membagi Layar / Split Screen:</strong> Ukuran browser tidak boleh dikecilkan atau dibagi dua.
            </li>
            <li>
              <strong>Dilarang Membuka Aplikasi Lain:</strong> Dilarang beralih ke WhatsApp, Calculator, PDF reader, atau aplikasi desktop lain.
            </li>
            <li>
              <strong>Dilarang Mengecilkan / Keluar Layar Penuh:</strong> Ujian wajib berjalan dalam mode Layar Penuh (Fullscreen).
            </li>
            <li>
              <strong>Dilarang Membuka Tab Lain:</strong> Pindah tab atau minimize browser terdeteksi otomatis.
            </li>
          </ul>

          <div className="pt-2 border-t border-red-800/80 grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px]">
            <div className="p-2.5 bg-amber-500/20 rounded-xl border border-amber-500/30 text-amber-200">
              <span className="font-bold text-amber-400 block">⚠️ Peringatan ke-1:</span>
              Terdeteksi nyontek = <strong>Langsung Ter-LOGOUT Otomatis</strong> + Pesan Suara Peringatan.
            </div>
            <div className="p-2.5 bg-red-600/30 rounded-xl border border-red-500/40 text-red-200">
              <span className="font-bold text-red-400 block">🚫 Peringatan ke-2:</span>
              Terdeteksi nyontek = <strong>AKUN DIBLOKIR PERMANEN</strong> + Pesan Suara Peringatan.
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-3 pt-2">
          <button
            onClick={onCancel}
            className="flex-1 py-3 bg-zinc-700 hover:bg-zinc-600 text-white font-bold text-xs rounded-xl transition-all"
          >
            Batal / Kembali
          </button>

          <button
            onClick={onStartExam}
            className="flex-2 py-3 bg-gradient-to-r from-red-600 via-red-700 to-red-800 hover:from-red-500 hover:to-red-700 text-white font-black text-sm rounded-xl shadow-lg transition-all transform active:scale-95 flex items-center justify-center space-x-2"
          >
            <Maximize className="w-5 h-5" />
            <span>MASUK MODE FULLSCREEN & MULAI UJIAN</span>
          </button>
        </div>

        <div className="text-center">
          <button
            onClick={() => playCheatingWarningSound(1)}
            className="text-[11px] text-zinc-400 hover:text-amber-400 inline-flex items-center space-x-1"
          >
            <Volume2 className="w-3 h-3 text-amber-400" />
            <span>Tes Contoh Suara Peringatan</span>
          </button>
        </div>
      </div>
    </div>
  );
};
