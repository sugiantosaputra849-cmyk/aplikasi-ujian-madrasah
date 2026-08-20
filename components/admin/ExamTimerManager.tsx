'use client';

import React, { useState } from 'react';
import { Clock, Plus, CheckCircle2, Play, Pause, Trash2, ShieldCheck } from 'lucide-react';
import { ClassItem, ExamSettings, SubjectItem } from '@/lib/types';

interface ExamTimerManagerProps {
  exams: ExamSettings[];
  subjects: SubjectItem[];
  classes: ClassItem[];
  onSaveExam: (exam: ExamSettings) => void;
  onToggleActive: (id: string) => void;
  onDeleteExam: (id: string) => void;
}

export const ExamTimerManager: React.FC<ExamTimerManagerProps> = ({
  exams,
  subjects,
  classes,
  onSaveExam,
  onToggleActive,
  onDeleteExam,
}) => {
  const [title, setTitle] = useState('');
  const [selectedSubjectId, setSelectedSubjectId] = useState<string>(subjects[0]?.id || '');
  const [selectedClassId, setSelectedClassId] = useState<string>(classes[0]?.id || '');
  const [durationMinutes, setDurationMinutes] = useState<number>(60);
  const [passScore, setPassScore] = useState<number>(70);
  const [successMsg, setSuccessMsg] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedSubjectId || !selectedClassId || !title.trim()) {
      alert('Silahkan isi judul ujian, mata pelajaran, dan kelas!');
      return;
    }

    const newExam: ExamSettings = {
      id: `ex-${Date.now()}`,
      title: title.trim(),
      subjectId: selectedSubjectId,
      classId: selectedClassId,
      durationMinutes: Number(durationMinutes) || 60,
      passScore: Number(passScore) || 70,
      isActive: true,
    };

    onSaveExam(newExam);
    setTitle('');
    setSuccessMsg('Jadwal dan pengaturan waktu ujian berhasil disimpan!');
    setTimeout(() => setSuccessMsg(''), 4000);
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-white p-5 rounded-2xl border border-zinc-200 shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-extrabold text-zinc-900 flex items-center space-x-2">
            <Clock className="w-6 h-6 text-red-600" />
            <span>Pengaturan Waktu & Jadwal Ujian</span>
          </h2>
          <p className="text-xs text-zinc-500 mt-1">
            Atur durasi ujian (menit), nilai batas kelulusan (KKM), serta aktifkan/nonaktifkan status ujian per kelas dan mata pelajaran.
          </p>
        </div>
      </div>

      {successMsg && (
        <div className="p-3 bg-emerald-50 border border-emerald-300 text-emerald-800 text-xs font-bold rounded-xl flex items-center space-x-2 animate-fadeIn">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* New Exam Timer Form */}
        <div className="lg:col-span-1 bg-white p-5 rounded-2xl border border-zinc-200 shadow-sm space-y-4">
          <h3 className="text-sm font-extrabold text-zinc-800 uppercase tracking-wider flex items-center space-x-2">
            <Plus className="w-4 h-4 text-red-600" />
            <span>Buat Sesi & Timer Ujian</span>
          </h3>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-extrabold text-zinc-700 uppercase tracking-wider mb-1">
                Judul Ujian:
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Contoh: Ujian Akhir Semester Matematika"
                className="w-full p-2.5 text-xs sm:text-sm bg-zinc-50 border border-zinc-300 rounded-xl focus:ring-2 focus:ring-red-600 focus:bg-white text-zinc-900"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-extrabold text-zinc-700 uppercase tracking-wider mb-1">
                Mata Pelajaran:
              </label>
              <select
                value={selectedSubjectId}
                onChange={(e) => setSelectedSubjectId(e.target.value)}
                className="w-full p-2.5 text-xs font-bold bg-zinc-50 border border-zinc-300 rounded-xl focus:ring-2 focus:ring-red-600"
              >
                {subjects.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-extrabold text-zinc-700 uppercase tracking-wider mb-1">
                Kelas Peserta:
              </label>
              <select
                value={selectedClassId}
                onChange={(e) => setSelectedClassId(e.target.value)}
                className="w-full p-2.5 text-xs font-bold bg-zinc-50 border border-zinc-300 rounded-xl focus:ring-2 focus:ring-red-600"
              >
                {classes.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-extrabold text-zinc-700 uppercase tracking-wider mb-1">
                  Durasi (Menit):
                </label>
                <input
                  type="number"
                  value={durationMinutes}
                  onChange={(e) => setDurationMinutes(Number(e.target.value))}
                  min={5}
                  max={300}
                  className="w-full p-2.5 text-xs font-extrabold bg-zinc-50 border border-zinc-300 rounded-xl focus:ring-2 focus:ring-red-600"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-extrabold text-zinc-700 uppercase tracking-wider mb-1">
                  Batas Kelulusan (KKM):
                </label>
                <input
                  type="number"
                  value={passScore}
                  onChange={(e) => setPassScore(Number(e.target.value))}
                  min={1}
                  max={100}
                  className="w-full p-2.5 text-xs font-extrabold bg-zinc-50 border border-zinc-300 rounded-xl focus:ring-2 focus:ring-red-600"
                  required
                />
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-2.5 bg-red-600 hover:bg-red-700 text-white font-extrabold text-xs rounded-xl shadow-md transition-all active:scale-95 flex items-center justify-center space-x-1.5"
            >
              <Plus className="w-4 h-4" />
              <span>SIMPAN JADWAL UJIAN</span>
            </button>
          </form>
        </div>

        {/* Existing Exam Timers Table */}
        <div className="lg:col-span-2 bg-white p-5 rounded-2xl border border-zinc-200 shadow-sm space-y-4">
          <h3 className="text-sm font-extrabold text-zinc-800 uppercase tracking-wider flex items-center space-x-2">
            <Clock className="w-4 h-4 text-red-600" />
            <span>Daftar Sesi Ujian Aktif ({exams.length})</span>
          </h3>

          {exams.length === 0 ? (
            <div className="p-8 text-center text-zinc-400 text-xs italic bg-zinc-50 rounded-xl border border-dashed border-zinc-200">
              Belum ada pengaturan ujian.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="bg-zinc-100 text-zinc-700 font-extrabold uppercase border-b border-zinc-200">
                    <th className="py-2.5 px-3">Judul Ujian</th>
                    <th className="py-2.5 px-3">Mapel & Kelas</th>
                    <th className="py-2.5 px-3">Waktu</th>
                    <th className="py-2.5 px-3">KKM</th>
                    <th className="py-2.5 px-3">Status</th>
                    <th className="py-2.5 px-3 text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-100">
                  {exams.map((exam) => {
                    const subjectName = subjects.find((s) => s.id === exam.subjectId)?.name || 'Mapel';
                    const className = classes.find((c) => c.id === exam.classId)?.name || 'Kelas';

                    return (
                      <tr key={exam.id} className="hover:bg-red-50/30 transition-colors">
                        <td className="py-2.5 px-3 font-extrabold text-zinc-900 text-sm">
                          {exam.title}
                        </td>
                        <td className="py-2.5 px-3">
                          <span className="font-bold text-zinc-800 block">{subjectName}</span>
                          <span className="text-[10px] text-red-700 font-extrabold uppercase">{className}</span>
                        </td>
                        <td className="py-2.5 px-3 font-extrabold text-zinc-900">
                          <span className="inline-flex items-center space-x-1 bg-zinc-100 px-2 py-0.5 rounded border border-zinc-200 text-zinc-800">
                            <Clock className="w-3 h-3 text-red-600" />
                            <span>{exam.durationMinutes} Menit</span>
                          </span>
                        </td>
                        <td className="py-2.5 px-3 font-extrabold text-amber-700">
                          {exam.passScore}
                        </td>
                        <td className="py-2.5 px-3">
                          {exam.isActive ? (
                            <span className="bg-emerald-100 text-emerald-800 border border-emerald-300 font-black px-2 py-0.5 rounded text-[10px] uppercase flex items-center w-max space-x-1">
                              <Play className="w-3 h-3 text-emerald-600 fill-emerald-600" />
                              <span>AKTIF</span>
                            </span>
                          ) : (
                            <span className="bg-zinc-100 text-zinc-600 border border-zinc-300 font-bold px-2 py-0.5 rounded text-[10px] uppercase flex items-center w-max space-x-1">
                              <Pause className="w-3 h-3 text-zinc-500" />
                              <span>NONAKTIF</span>
                            </span>
                          )}
                        </td>
                        <td className="py-2.5 px-3 text-right">
                          <div className="flex items-center justify-end space-x-1">
                            <button
                              onClick={() => onToggleActive(exam.id)}
                              className={`px-2 py-1 text-[11px] font-bold rounded-lg transition-all flex items-center space-x-1 ${
                                exam.isActive
                                  ? 'bg-amber-100 text-amber-800 hover:bg-amber-200'
                                  : 'bg-emerald-600 text-white hover:bg-emerald-700'
                              }`}
                            >
                              {exam.isActive ? 'Nonaktifkan' : 'Aktifkan'}
                            </button>
                            <button
                              onClick={() => onDeleteExam(exam.id)}
                              className="p-1 text-zinc-400 hover:text-red-600 hover:bg-red-100 rounded-lg transition-colors"
                              title="Hapus Sesi"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
