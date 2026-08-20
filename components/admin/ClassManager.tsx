'use client';

import React, { useState } from 'react';
import { Layers, Plus, Trash2, CheckCircle2, ListFilter } from 'lucide-react';
import { ClassItem } from '@/lib/types';

interface ClassManagerProps {
  classes: ClassItem[];
  onAddClasses: (names: string[]) => void;
  onDeleteClass: (id: string) => void;
}

export const ClassManager: React.FC<ClassManagerProps> = ({
  classes,
  onAddClasses,
  onDeleteClass,
}) => {
  const [bulkInput, setBulkInput] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const handleBulkSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const lines = bulkInput
      .split('\n')
      .map((l) => l.trim())
      .filter((l) => l.length > 0);

    if (lines.length === 0) return;

    onAddClasses(lines);
    setBulkInput('');
    setSuccessMsg(`Berhasil menambahkan ${lines.length} kelas baru!`);
    setTimeout(() => setSuccessMsg(''), 4000);
  };

  return (
    <div className="space-y-6">
      {/* Header Info Banner */}
      <div className="bg-white p-5 rounded-2xl border border-zinc-200 shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-extrabold text-zinc-900 flex items-center space-x-2">
            <Layers className="w-6 h-6 text-red-600" />
            <span>Manajemen & Input Masal Kelas</span>
          </h2>
          <p className="text-xs text-zinc-500 mt-1">
            Tambah kelas secara masal dengan memasukkan nama-nama kelas per baris (misal: 10 IPA 1, 10 IPA 2, 11 IPS 1)
          </p>
        </div>
        <div className="bg-red-50 text-red-700 px-3 py-1.5 rounded-xl font-bold text-xs border border-red-200">
          Total Kelas: {classes.length}
        </div>
      </div>

      {successMsg && (
        <div className="p-3 bg-emerald-50 border border-emerald-300 text-emerald-800 text-xs font-bold rounded-xl flex items-center space-x-2 animate-fadeIn">
          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          <span>{successMsg}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Form Input Masal */}
        <div className="lg:col-span-1 bg-white p-5 rounded-2xl border border-zinc-200 shadow-sm">
          <h3 className="text-sm font-extrabold text-zinc-800 uppercase tracking-wider mb-3 flex items-center space-x-2">
            <Plus className="w-4 h-4 text-red-600" />
            <span>Input Kelas Secara Masal</span>
          </h3>
          <form onSubmit={handleBulkSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-zinc-600 mb-1">
                Tuliskan Nama Kelas (1 baris = 1 kelas):
              </label>
              <textarea
                value={bulkInput}
                onChange={(e) => setBulkInput(e.target.value)}
                rows={6}
                placeholder={`10 IPA 1\n10 IPA 2\n11 IPS 1\n12 MIPA 3`}
                className="w-full p-3 text-xs sm:text-sm bg-zinc-50 border border-zinc-300 rounded-xl focus:ring-2 focus:ring-red-600 focus:bg-white text-zinc-900 focus:outline-none font-mono"
                required
              />
            </div>
            <button
              type="submit"
              className="w-full py-2.5 bg-red-600 hover:bg-red-700 text-white font-extrabold text-xs rounded-xl shadow-md transition-all active:scale-95 flex items-center justify-center space-x-1.5"
            >
              <Plus className="w-4 h-4" />
              <span>SIMPAN KELAS MASAL</span>
            </button>
          </form>
        </div>

        {/* Daftar Kelas List Table */}
        <div className="lg:col-span-2 bg-white p-5 rounded-2xl border border-zinc-200 shadow-sm">
          <h3 className="text-sm font-extrabold text-zinc-800 uppercase tracking-wider mb-3 flex items-center space-x-2">
            <ListFilter className="w-4 h-4 text-red-600" />
            <span>Daftar Kelas Terdaftar ({classes.length})</span>
          </h3>

          {classes.length === 0 ? (
            <div className="p-8 text-center text-zinc-400 text-xs italic bg-zinc-50 rounded-xl border border-dashed border-zinc-200">
              Belum ada data kelas. Silahkan input kelas secara masal di samping.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="bg-zinc-100 text-zinc-700 font-extrabold uppercase border-b border-zinc-200">
                    <th className="py-2.5 px-3">No</th>
                    <th className="py-2.5 px-3">Nama Kelas</th>
                    <th className="py-2.5 px-3">Tanggal Dibuat</th>
                    <th className="py-2.5 px-3 text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-100">
                  {classes.map((cls, idx) => (
                    <tr key={cls.id} className="hover:bg-red-50/40 transition-colors">
                      <td className="py-2.5 px-3 text-zinc-500 font-bold">{idx + 1}</td>
                      <td className="py-2.5 px-3 font-extrabold text-zinc-900 text-sm">{cls.name}</td>
                      <td className="py-2.5 px-3 text-zinc-400 text-[11px]">
                        {new Date(cls.createdAt).toLocaleDateString('id-ID', {
                          day: 'numeric',
                          month: 'short',
                          year: 'numeric',
                        })}
                      </td>
                      <td className="py-2.5 px-3 text-right">
                        <button
                          onClick={() => onDeleteClass(cls.id)}
                          className="p-1.5 text-zinc-400 hover:text-red-600 hover:bg-red-100 rounded-lg transition-colors"
                          title="Hapus Kelas"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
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
