'use client';

import React from 'react';
import {
  BookOpen,
  Clock,
  Play,
  ShieldAlert,
  Award,
  CheckCircle2,
  Volume2,
  AlertTriangle,
  User,
} from 'lucide-react';
import { ExamResultItem, ExamSettings, QuestionItem, StudentItem, SubjectItem } from '@/lib/types';
import { playCheatingWarningSound } from '@/lib/sound';

interface SiswaDashboardProps {
  student: StudentItem;
  exams: ExamSettings[];
  subjects: SubjectItem[];
  questions: QuestionItem[];
  results: ExamResultItem[];
  onSelectExam: (exam: ExamSettings) => void;
}

export const SiswaDashboard: React.FC<SiswaDashboardProps> = ({
  student,
  exams,
  subjects,
  questions,
  results,
  onSelectExam,
}) => {
  // Filter active exams assigned to student's class
  const classExams = exams.filter(
    (e) => (e.classId === student.classId || e.classId === 'ALL') && e.isActive
  );

  // Student's completed results
  const studentResults = results.filter((r) => r.studentId === student.id);

  if (student.isBlocked || student.violationCount >= 2) {
    return (
      <div className="min-h-[calc(100vh-4rem)] bg-zinc-900 flex items-center justify-center p-4">
        <div className="max-w-lg w-full bg-red-950 border-2 border-red-600 rounded-3xl p-8 text-center space-y-6 shadow-2xl animate-bounce">
          <ShieldAlert className="w-16 h-16 text-red-500 mx-auto" />
          <div className="space-y-2">
            <h2 className="text-2xl font-black text-white uppercase tracking-tight">AKUN TERBLOKIR!</h2>
            <p className="text-sm text-red-200">
              Halo <strong>{student.name}</strong>, akun Anda telah diblokir karena terdeteksi melakukan tindakan kecurangan dalam ujian sebanyak {student.violationCount} kali.
            </p>
          </div>

          <div className="p-4 bg-red-900/60 rounded-2xl border border-red-700 text-left space-y-2 text-xs text-red-100">
            <p className="font-bold flex items-center space-x-1.5 text-amber-300">
              <AlertTriangle className="w-4 h-4" />
              <span>Instruksi Pembukaan Blokir:</span>
            </p>
            <p>1. Silahkan laporkan kepada Pengawas Ujian / Admin Sekolah.</p>
            <p>2. Minta Admin untuk membukakan blokir di menu &apos;Kelola Siswa&apos;.</p>
          </div>

          <button
            onClick={() => playCheatingWarningSound(2)}
            className="w-full py-3 bg-red-600 hover:bg-red-700 text-white font-extrabold text-xs rounded-xl shadow-lg flex items-center justify-center space-x-2"
          >
            <Volume2 className="w-4 h-4" />
            <span>PUTAR SUARA PERINGATAN BLOKIR</span>
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Welcome Student Banner */}
      <div className="bg-gradient-to-r from-red-700 via-red-600 to-red-800 rounded-3xl p-6 sm:p-8 text-white shadow-xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
        <div className="space-y-2">
          <div className="inline-flex items-center space-x-2 bg-white/20 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider backdrop-blur-sm">
            <User className="w-3.5 h-3.5 text-amber-300" />
            <span>PORTAL SISWA - {student.className}</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-black tracking-tight">
            Selamat Datang, {student.name}!
          </h2>
          <p className="text-xs sm:text-sm text-red-100 max-w-xl">
            Pilih sesi ujian aktif di bawah ini untuk memulai pengerjaan. Pastikan koneksi stabil dan jaga kejujuran selama pengerjaan.
          </p>
        </div>

        {/* Violation Warning Status Badge */}
        <div className="bg-white/10 p-4 rounded-2xl border border-white/20 backdrop-blur-md text-right space-y-1 self-stretch sm:self-auto flex sm:flex-col justify-between items-end">
          <span className="text-[10px] uppercase font-bold text-red-200">Status Pengawasan</span>
          {student.violationCount === 1 ? (
            <span className="text-xs font-black text-amber-300 bg-amber-900/60 px-2.5 py-1 rounded-lg border border-amber-500/40">
              ⚠️ Peringatan 1 (Telah Ter-Logout 1x)
            </span>
          ) : (
            <span className="text-xs font-black text-emerald-300 bg-emerald-900/60 px-2.5 py-1 rounded-lg border border-emerald-500/40">
              ✓ Normal (0 Pelanggaran)
            </span>
          )}
        </div>
      </div>

      {/* Active Assigned Exams Section */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-black text-zinc-900 flex items-center space-x-2">
            <BookOpen className="w-5 h-5 text-red-600" />
            <span>Sesi Ujian Aktif Tersedia ({classExams.length})</span>
          </h3>
        </div>

        {classExams.length === 0 ? (
          <div className="p-8 text-center text-zinc-500 text-xs italic bg-white rounded-2xl border border-dashed border-zinc-200">
            Belum ada jadwal ujian aktif untuk kelas {student.className}.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {classExams.map((exam) => {
              const subject = subjects.find((s) => s.id === exam.subjectId);
              const examQuestions = questions.filter(
                (q) => q.subjectId === exam.subjectId && (q.classId === exam.classId || q.classId === 'ALL')
              );
              const existingResult = studentResults.find((r) => r.examId === exam.id);

              return (
                <div
                  key={exam.id}
                  className="bg-white rounded-3xl p-6 border border-zinc-200 shadow-md hover:border-red-400 hover:shadow-xl transition-all flex flex-col justify-between space-y-4"
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="bg-red-50 text-red-700 font-extrabold text-[11px] px-2.5 py-1 rounded-xl border border-red-200">
                        {subject?.name || 'Mata Pelajaran'}
                      </span>
                      <span className="text-xs font-bold text-zinc-500 flex items-center space-x-1">
                        <Clock className="w-3.5 h-3.5 text-amber-500" />
                        <span>{exam.durationMinutes} Menit</span>
                      </span>
                    </div>

                    <h4 className="text-base font-extrabold text-zinc-900 leading-snug">
                      {exam.title}
                    </h4>

                    <p className="text-xs text-zinc-500">
                      Total Soal: <strong className="text-zinc-800">{examQuestions.length} Pilihan Ganda</strong>
                    </p>
                  </div>

                  {existingResult ? (
                    <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-2xl space-y-1">
                      <div className="flex items-center justify-between text-xs font-bold text-emerald-800">
                        <span className="flex items-center space-x-1">
                          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                          <span>Ujian Telah Selesai</span>
                        </span>
                        <span className="text-sm font-black text-emerald-700">{existingResult.score} / 100</span>
                      </div>
                    </div>
                  ) : (
                    <button
                      onClick={() => onSelectExam(exam)}
                      className="w-full py-3 bg-red-600 hover:bg-red-700 text-white font-extrabold text-xs rounded-2xl shadow-md transition-all active:scale-95 flex items-center justify-center space-x-2"
                    >
                      <Play className="w-4 h-4 fill-white" />
                      <span>KERJAKAN SOAL SEKARANG</span>
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Student Completed History Section */}
      {studentResults.length > 0 && (
        <div className="space-y-4">
          <h3 className="text-lg font-black text-zinc-900 flex items-center space-x-2">
            <Award className="w-5 h-5 text-red-600" />
            <span>Riwayat Hasil Ujian Saya</span>
          </h3>

          <div className="bg-white rounded-3xl border border-zinc-200 p-5 shadow-sm overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="bg-zinc-100 text-zinc-700 font-extrabold uppercase border-b border-zinc-200">
                  <th className="py-2.5 px-3">Ujian / Mapel</th>
                  <th className="py-2.5 px-3">Nilai</th>
                  <th className="py-2.5 px-3">Benar / Salah</th>
                  <th className="py-2.5 px-3">Status</th>
                  <th className="py-2.5 px-3 text-right">Tanggal Pengerjaan</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100">
                {studentResults.map((res) => (
                  <tr key={res.id}>
                    <td className="py-2.5 px-3 font-extrabold text-zinc-900">{res.subjectName}</td>
                    <td className="py-2.5 px-3 font-black text-red-700 text-sm">{res.score}</td>
                    <td className="py-2.5 px-3 font-bold text-zinc-700">
                      <span className="text-emerald-600">{res.correctCount} Benar</span> /{' '}
                      <span className="text-red-600">{res.wrongCount} Salah</span>
                    </td>
                    <td className="py-2.5 px-3 font-extrabold text-emerald-600 uppercase">{res.status}</td>
                    <td className="py-2.5 px-3 text-right text-zinc-500">
                      {res.submittedAt ? new Date(res.submittedAt).toLocaleDateString('id-ID') : '-'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
