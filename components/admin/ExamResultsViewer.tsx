'use client';

import React, { useState } from 'react';
import { Award, Download, Search, ShieldAlert, CheckCircle2, XCircle, AlertOctagon, Eye } from 'lucide-react';
import { ClassItem, ExamResultItem, StudentItem, SubjectItem } from '@/lib/types';

interface ExamResultsViewerProps {
  results: ExamResultItem[];
  students: StudentItem[];
  classes: ClassItem[];
  subjects: SubjectItem[];
}

export const ExamResultsViewer: React.FC<ExamResultsViewerProps> = ({
  results,
  students,
  classes,
  subjects,
}) => {
  const [filterClass, setFilterClass] = useState<string>('ALL');
  const [filterSubject, setFilterSubject] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedResult, setSelectedResult] = useState<ExamResultItem | null>(null);

  const filteredResults = results.filter((r) => {
    const matchesClass = filterClass === 'ALL' || r.classId === filterClass;
    const matchesSubject = filterSubject === 'ALL' || r.subjectId === filterSubject;
    const matchesSearch =
      r.studentName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      r.subjectName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      r.className.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesClass && matchesSubject && matchesSearch;
  });

  // CSV Export
  const handleExportCSV = () => {
    if (filteredResults.length === 0) {
      alert('Tidak ada data hasil ujian untuk diexport.');
      return;
    }

    let csv = 'data:text/csv;charset=utf-8,Nama Siswa,Kelas,Mata Pelajaran,Nilai,Benar,Salah,Status,Jumlah Pelanggaran,Waktu Selesai\n';
    filteredResults.forEach((r) => {
      csv += `"${r.studentName}","${r.className}","${r.subjectName}",${r.score},${r.correctCount},${r.wrongCount},"${r.status}",${r.violationCountAtSubmit},"${r.submittedAt ? new Date(r.submittedAt).toLocaleString('id-ID') : '-'}"\n`;
    });

    const encodedUri = encodeURI(csv);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `Hasil_Ujian_Siswa_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-white p-5 rounded-2xl border border-zinc-200 shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-extrabold text-zinc-900 flex items-center space-x-2">
            <Award className="w-6 h-6 text-red-600" />
            <span>Rekapitulasi Hasil Ujian & Log Pelanggaran</span>
          </h2>
          <p className="text-xs text-zinc-500 mt-1">
            Pantau nilai hasil ujian seluruh siswa, status kelulusan, dan catatan kecurangan/pelanggaran waktu pengerjaan.
          </p>
        </div>
        <button
          onClick={handleExportCSV}
          className="flex items-center space-x-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-extrabold px-3.5 py-2 rounded-xl shadow-sm transition-all"
        >
          <Download className="w-4 h-4" />
          <span>Export Rekap CSV</span>
        </button>
      </div>

      {/* Filter Toolbar */}
      <div className="bg-white p-4 rounded-2xl border border-zinc-200 shadow-sm flex flex-wrap items-center justify-between gap-3">
        <div className="relative flex-1 min-w-[200px]">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari nama siswa, kelas, mapel..."
            className="w-full pl-8 pr-3 py-2 text-xs bg-zinc-50 border border-zinc-300 rounded-xl focus:ring-2 focus:ring-red-600"
          />
          <Search className="w-4 h-4 text-zinc-400 absolute left-2.5 top-2.5" />
        </div>

        <div className="flex items-center space-x-2">
          <select
            value={filterClass}
            onChange={(e) => setFilterClass(e.target.value)}
            className="py-2 px-3 text-xs bg-zinc-50 border border-zinc-300 rounded-xl font-bold"
          >
            <option value="ALL">Semua Kelas</option>
            {classes.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>

          <select
            value={filterSubject}
            onChange={(e) => setFilterSubject(e.target.value)}
            className="py-2 px-3 text-xs bg-zinc-50 border border-zinc-300 rounded-xl font-bold"
          >
            <option value="ALL">Semua Mapel</option>
            {subjects.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Results Table */}
      <div className="bg-white p-5 rounded-2xl border border-zinc-200 shadow-sm">
        {filteredResults.length === 0 ? (
          <div className="p-12 text-center text-zinc-400 text-xs italic bg-zinc-50 rounded-xl border border-dashed border-zinc-200">
            Belum ada rekap pengerjaan ujian siswa.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="bg-zinc-100 text-zinc-700 font-extrabold uppercase border-b border-zinc-200">
                  <th className="py-2.5 px-3">Nama Siswa</th>
                  <th className="py-2.5 px-3">Kelas & Mapel</th>
                  <th className="py-2.5 px-3 text-center">Nilai Akhir</th>
                  <th className="py-2.5 px-3 text-center">Benar / Salah</th>
                  <th className="py-2.5 px-3 text-center">Pelanggaran</th>
                  <th className="py-2.5 px-3">Status</th>
                  <th className="py-2.5 px-3 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100">
                {filteredResults.map((r) => {
                  const student = students.find((s) => s.id === r.studentId);
                  const isDiskualifikasi = r.status === 'Didiskualifikasi' || r.violationCountAtSubmit >= 2;

                  return (
                    <tr key={r.id} className="hover:bg-red-50/30 transition-colors">
                      <td className="py-2.5 px-3 font-extrabold text-zinc-900 text-sm">
                        {r.studentName}
                        {student?.isBlocked && (
                          <span className="block text-[10px] text-red-600 font-black uppercase">
                            (Akun Terblokir)
                          </span>
                        )}
                      </td>

                      <td className="py-2.5 px-3">
                        <span className="font-bold text-zinc-900 block">{r.subjectName}</span>
                        <span className="bg-zinc-100 text-zinc-700 font-bold px-1.5 py-0.5 rounded text-[10px] border border-zinc-200">
                          {r.className}
                        </span>
                      </td>

                      <td className="py-2.5 px-3 text-center">
                        <span className="text-base font-black text-red-700 bg-red-50 px-2.5 py-1 rounded-xl border border-red-200 inline-block min-w-[50px]">
                          {r.score}
                        </span>
                      </td>

                      <td className="py-2.5 px-3 text-center font-bold">
                        <span className="text-emerald-600">{r.correctCount}✓</span>
                        <span className="text-zinc-300 mx-1">/</span>
                        <span className="text-red-600">{r.wrongCount}✗</span>
                      </td>

                      <td className="py-2.5 px-3 text-center">
                        {r.violationCountAtSubmit > 0 ? (
                          <span className="bg-red-100 text-red-800 font-black px-2 py-0.5 rounded text-[10px] uppercase inline-flex items-center space-x-1 border border-red-300">
                            <ShieldAlert className="w-3 h-3 text-red-600" />
                            <span>{r.violationCountAtSubmit}x Melanggar</span>
                          </span>
                        ) : (
                          <span className="text-emerald-600 font-bold text-[11px]">0 (Aman)</span>
                        )}
                      </td>

                      <td className="py-2.5 px-3">
                        {isDiskualifikasi ? (
                          <span className="bg-red-600 text-white font-black px-2 py-0.5 rounded text-[10px] uppercase flex items-center w-max space-x-1 shadow-sm">
                            <AlertOctagon className="w-3 h-3" />
                            <span>DISKUALIFIKASI</span>
                          </span>
                        ) : r.status === 'Lulus' ? (
                          <span className="bg-emerald-100 text-emerald-800 border border-emerald-300 font-black px-2 py-0.5 rounded text-[10px] uppercase flex items-center w-max space-x-1">
                            <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                            <span>LULUS</span>
                          </span>
                        ) : (
                          <span className="bg-amber-100 text-amber-800 border border-amber-300 font-black px-2 py-0.5 rounded text-[10px] uppercase flex items-center w-max space-x-1">
                            <XCircle className="w-3 h-3 text-amber-600" />
                            <span>TIDAK LULUS</span>
                          </span>
                        )}
                      </td>

                      <td className="py-2.5 px-3 text-right">
                        <button
                          onClick={() => setSelectedResult(r)}
                          className="px-2.5 py-1 bg-zinc-100 hover:bg-red-100 text-zinc-800 hover:text-red-700 rounded-lg text-[11px] font-bold inline-flex items-center space-x-1 border border-zinc-200 transition-colors"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          <span>Detail</span>
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Result Details Modal */}
      {selectedResult && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-red-200 space-y-4">
            <div className="flex items-center justify-between border-b pb-3">
              <h3 className="font-extrabold text-base text-zinc-900">
                Detail Lembar Ujian Siswa
              </h3>
              <button
                onClick={() => setSelectedResult(null)}
                className="text-zinc-400 hover:text-zinc-700 text-sm font-bold"
              >
                ✕
              </button>
            </div>

            <div className="space-y-2 text-xs">
              <div className="flex justify-between py-1 border-b">
                <span className="text-zinc-500 font-bold">Nama Siswa:</span>
                <span className="font-extrabold text-zinc-900">{selectedResult.studentName}</span>
              </div>
              <div className="flex justify-between py-1 border-b">
                <span className="text-zinc-500 font-bold">Kelas / Mapel:</span>
                <span className="font-bold text-zinc-800">
                  {selectedResult.className} - {selectedResult.subjectName}
                </span>
              </div>
              <div className="flex justify-between py-1 border-b">
                <span className="text-zinc-500 font-bold">Nilai Akhir:</span>
                <span className="font-black text-red-600 text-sm">{selectedResult.score} / 100</span>
              </div>
              <div className="flex justify-between py-1 border-b">
                <span className="text-zinc-500 font-bold">Total Pelanggaran:</span>
                <span className="font-extrabold text-red-600">
                  {selectedResult.violationCountAtSubmit} Kali Terdeteksi Nyontek
                </span>
              </div>
              <div className="flex justify-between py-1 border-b">
                <span className="text-zinc-500 font-bold">Waktu Dikirim:</span>
                <span className="font-medium text-zinc-700">
                  {selectedResult.submittedAt
                    ? new Date(selectedResult.submittedAt).toLocaleString('id-ID')
                    : 'Belum Selesai'}
                </span>
              </div>
            </div>

            <button
              onClick={() => setSelectedResult(null)}
              className="w-full py-2 bg-zinc-800 text-white font-bold text-xs rounded-xl"
            >
              Tutup
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
