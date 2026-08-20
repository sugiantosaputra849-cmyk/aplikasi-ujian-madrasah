'use client';

import React, { useState } from 'react';
import { UserPlus, Users, Key, Download, RefreshCw, ShieldCheck, ShieldAlert, CheckCircle2, Search, Trash2 } from 'lucide-react';
import { ClassItem, StudentItem } from '@/lib/types';
import { generateStudentUsername } from '@/lib/storage';

interface StudentManagerProps {
  students: StudentItem[];
  classes: ClassItem[];
  onAddStudents: (newStudents: Omit<StudentItem, 'id' | 'createdAt'>[]) => void;
  onUnblockStudent: (studentId: string) => void;
  onDeleteStudent: (studentId: string) => void;
}

export const StudentManager: React.FC<StudentManagerProps> = ({
  students,
  classes,
  onAddStudents,
  onUnblockStudent,
  onDeleteStudent,
}) => {
  const [selectedClassId, setSelectedClassId] = useState<string>(classes[0]?.id || '');
  const [bulkNames, setBulkNames] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [filterClass, setFilterClass] = useState<string>('ALL');

  const handleBulkSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedClassId) {
      alert('Silahkan pilih kelas terlebih dahulu!');
      return;
    }

    const selectedClass = classes.find((c) => c.id === selectedClassId);
    if (!selectedClass) return;

    const names = bulkNames
      .split('\n')
      .map((n) => n.trim())
      .filter((n) => n.length > 0);

    if (names.length === 0) return;

    const existingUsernames = students.map((s) => s.username);
    const newStudentsToCreate: Omit<StudentItem, 'id' | 'createdAt'>[] = [];

    names.forEach((name) => {
      const generatedUsername = generateStudentUsername(name, selectedClass.name, [
        ...existingUsernames,
        ...newStudentsToCreate.map((s) => s.username),
      ]);

      newStudentsToCreate.push({
        name,
        classId: selectedClass.id,
        className: selectedClass.name,
        username: generatedUsername,
        password: 'siswa123',
        violationCount: 0,
        isBlocked: false,
        violationLogs: [],
      });
    });

    onAddStudents(newStudentsToCreate);
    setBulkNames('');
    setSuccessMsg(`Berhasil menambahkan ${names.length} siswa untuk kelas ${selectedClass.name}! Username & Password (siswa123) telah dibuat otomatis.`);
    setTimeout(() => setSuccessMsg(''), 5000);
  };

  // Export Accounts to CSV format
  const handleExportCSV = () => {
    const filtered = filteredStudents;
    if (filtered.length === 0) {
      alert('Tidak ada data siswa untuk diexport.');
      return;
    }

    let csvContent = 'data:text/csv;charset=utf-8,Nama,Kelas,Username,Password,Status,Pelanggaran\n';
    filtered.forEach((s) => {
      const statusText = s.isBlocked ? 'DIBLOKIR' : s.violationCount === 1 ? 'PERINGATAN 1' : 'AKTIF';
      csvContent += `"${s.name}","${s.className}","${s.username}","${s.password}","${statusText}",${s.violationCount}\n`;
    });

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `Daftar_Akun_Siswa_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const filteredStudents = students.filter((s) => {
    const matchesClass = filterClass === 'ALL' || s.classId === filterClass;
    const matchesSearch =
      s.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.username.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.className.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesClass && matchesSearch;
  });

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-white p-5 rounded-2xl border border-zinc-200 shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-extrabold text-zinc-900 flex items-center space-x-2">
            <Users className="w-6 h-6 text-red-600" />
            <span>Input Siswa Masal & Buat Akun Otomatis</span>
          </h2>
          <p className="text-xs text-zinc-500 mt-1">
            Input hanya NAMA siswa secara masal. Sistem akan otomatis generate Username unik dan Password (<strong>siswa123</strong>).
          </p>
        </div>
        <div className="flex items-center space-x-2">
          <button
            onClick={handleExportCSV}
            className="flex items-center space-x-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-extrabold px-3 py-2 rounded-xl shadow-sm transition-all"
          >
            <Download className="w-4 h-4" />
            <span>Export Akun CSV</span>
          </button>
        </div>
      </div>

      {successMsg && (
        <div className="p-3 bg-emerald-50 border border-emerald-300 text-emerald-800 text-xs font-bold rounded-xl flex items-center space-x-2 animate-fadeIn">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Bulk Input Form */}
        <div className="lg:col-span-1 bg-white p-5 rounded-2xl border border-zinc-200 shadow-sm space-y-4">
          <h3 className="text-sm font-extrabold text-zinc-800 uppercase tracking-wider flex items-center space-x-2">
            <UserPlus className="w-4 h-4 text-red-600" />
            <span>Form Input Siswa Masal</span>
          </h3>

          <form onSubmit={handleBulkSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-extrabold text-zinc-700 uppercase tracking-wider mb-1">
                1. Pilih Kelas Target:
              </label>
              <select
                value={selectedClassId}
                onChange={(e) => setSelectedClassId(e.target.value)}
                className="w-full p-2.5 text-xs sm:text-sm bg-zinc-50 border border-zinc-300 rounded-xl focus:ring-2 focus:ring-red-600 focus:bg-white text-zinc-900 focus:outline-none font-bold"
                required
              >
                <option value="" disabled>
                  -- Pilih Kelas --
                </option>
                {classes.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
              {classes.length === 0 && (
                <p className="text-[11px] text-red-600 mt-1 italic">
                  *Belum ada kelas. Buat kelas di menu &apos;Kelola Kelas&apos; terlebih dahulu.
                </p>
              )}
            </div>

            <div>
              <label className="block text-xs font-extrabold text-zinc-700 uppercase tracking-wider mb-1">
                2. Input Nama-Nama Siswa (1 Nama per baris):
              </label>
              <textarea
                value={bulkNames}
                onChange={(e) => setBulkNames(e.target.value)}
                rows={7}
                placeholder={`Ahmad Risky\nBudi Pratama\nCitra Dewi\nDian Permata`}
                className="w-full p-3 text-xs sm:text-sm bg-zinc-50 border border-zinc-300 rounded-xl focus:ring-2 focus:ring-red-600 focus:bg-white text-zinc-900 focus:outline-none font-sans"
                required
              />
            </div>

            <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-[11px] text-red-800 space-y-1">
              <p className="font-bold">⚡ Ketentuan Akun Otomatis:</p>
              <p>• Password Default: <code className="bg-white px-1 py-0.5 rounded border border-red-300 font-mono text-red-700">siswa123</code></p>
              <p>• Username Dibuat Dari Nama + Kelas (Contoh: <code className="bg-white px-1 py-0.5 rounded border border-red-300 font-mono text-red-700">ahmad.10ipa1</code>)</p>
            </div>

            <button
              type="submit"
              disabled={classes.length === 0}
              className="w-full py-2.5 bg-red-600 hover:bg-red-700 disabled:bg-zinc-300 text-white font-extrabold text-xs rounded-xl shadow-md transition-all active:scale-95 flex items-center justify-center space-x-1.5"
            >
              <UserPlus className="w-4 h-4" />
              <span>GENERATE AKUN SISWA MASAL</span>
            </button>
          </form>
        </div>

        {/* Student Credential List Table */}
        <div className="lg:col-span-2 bg-white p-5 rounded-2xl border border-zinc-200 shadow-sm space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <h3 className="text-sm font-extrabold text-zinc-800 uppercase tracking-wider flex items-center space-x-2">
              <Key className="w-4 h-4 text-red-600" />
              <span>Daftar Akun Siswa ({filteredStudents.length})</span>
            </h3>

            {/* Filters */}
            <div className="flex items-center space-x-2">
              <div className="relative flex-1 sm:w-48">
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Cari siswa / username..."
                  className="w-full pl-8 pr-3 py-1.5 text-xs bg-zinc-50 border border-zinc-300 rounded-xl focus:outline-none focus:ring-1 focus:ring-red-600"
                />
                <Search className="w-3.5 h-3.5 text-zinc-400 absolute left-2.5 top-2" />
              </div>

              <select
                value={filterClass}
                onChange={(e) => setFilterClass(e.target.value)}
                className="py-1.5 px-2.5 text-xs bg-zinc-50 border border-zinc-300 rounded-xl focus:outline-none focus:ring-1 focus:ring-red-600 font-bold"
              >
                <option value="ALL">Semua Kelas</option>
                {classes.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {filteredStudents.length === 0 ? (
            <div className="p-8 text-center text-zinc-400 text-xs italic bg-zinc-50 rounded-xl border border-dashed border-zinc-200">
              Tidak ada data siswa. Silahkan masukan nama siswa di panel kiri.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="bg-zinc-100 text-zinc-700 font-extrabold uppercase border-b border-zinc-200">
                    <th className="py-2.5 px-3">Nama Siswa</th>
                    <th className="py-2.5 px-3">Kelas</th>
                    <th className="py-2.5 px-3">Username</th>
                    <th className="py-2.5 px-3">Password</th>
                    <th className="py-2.5 px-3">Status Kecurangan</th>
                    <th className="py-2.5 px-3 text-right">Aksi Admin</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-100">
                  {filteredStudents.map((student) => (
                    <tr key={student.id} className="hover:bg-red-50/30 transition-colors">
                      <td className="py-2.5 px-3 font-extrabold text-zinc-900 text-sm">
                        {student.name}
                      </td>
                      <td className="py-2.5 px-3">
                        <span className="bg-zinc-100 text-zinc-800 font-bold px-2 py-0.5 rounded text-[11px] border border-zinc-200">
                          {student.className}
                        </span>
                      </td>
                      <td className="py-2.5 px-3 font-mono text-red-700 font-bold">
                        {student.username}
                      </td>
                      <td className="py-2.5 px-3 font-mono text-zinc-600">
                        {student.password}
                      </td>
                      <td className="py-2.5 px-3">
                        {student.isBlocked ? (
                          <span className="bg-red-600 text-white font-black px-2 py-0.5 rounded text-[10px] uppercase flex items-center w-max space-x-1 shadow-sm animate-pulse">
                            <ShieldAlert className="w-3 h-3" />
                            <span>DIBLOKIR ({student.violationCount}x)</span>
                          </span>
                        ) : student.violationCount === 1 ? (
                          <span className="bg-amber-100 text-amber-800 border border-amber-300 font-bold px-2 py-0.5 rounded text-[10px] uppercase flex items-center w-max space-x-1">
                            <ShieldAlert className="w-3 h-3 text-amber-600" />
                            <span>PERINGATAN 1 (LOGOUT)</span>
                          </span>
                        ) : (
                          <span className="bg-emerald-100 text-emerald-800 border border-emerald-300 font-bold px-2 py-0.5 rounded text-[10px] uppercase flex items-center w-max space-x-1">
                            <ShieldCheck className="w-3 h-3 text-emerald-600" />
                            <span>NORMAL / AMAN</span>
                          </span>
                        )}
                      </td>
                      <td className="py-2.5 px-3 text-right">
                        <div className="flex items-center justify-end space-x-1">
                          {(student.isBlocked || student.violationCount > 0) && (
                            <button
                              onClick={() => onUnblockStudent(student.id)}
                              className="px-2 py-1 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-[11px] font-bold flex items-center space-x-1 shadow-sm"
                              title="Buka Blokir & Reset Pelanggaran"
                            >
                              <RefreshCw className="w-3 h-3" />
                              <span>Buka Blokir</span>
                            </button>
                          )}
                          <button
                            onClick={() => onDeleteStudent(student.id)}
                            className="p-1 text-zinc-400 hover:text-red-600 hover:bg-red-100 rounded-lg transition-colors"
                            title="Hapus Siswa"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
