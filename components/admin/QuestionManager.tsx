'use client';

import React, { useState } from 'react';
import { HelpCircle, Plus, Sparkles, FileText, Trash2, CheckCircle2, Search, Filter } from 'lucide-react';
import { ClassItem, QuestionItem, SubjectItem } from '@/lib/types';

interface QuestionManagerProps {
  questions: QuestionItem[];
  subjects: SubjectItem[];
  classes: ClassItem[];
  onAddQuestion: (q: Omit<QuestionItem, 'id'>) => void;
  onAddQuestionsBatch: (qList: Omit<QuestionItem, 'id'>[]) => void;
  onDeleteQuestion: (id: string) => void;
}

export const QuestionManager: React.FC<QuestionManagerProps> = ({
  questions,
  subjects,
  classes,
  onAddQuestion,
  onAddQuestionsBatch,
  onDeleteQuestion,
}) => {
  const [activeMode, setActiveMode] = useState<'single' | 'bulk' | 'ai'>('single');

  // Single Question Form State
  const [selectedSubjectId, setSelectedSubjectId] = useState<string>(subjects[0]?.id || '');
  const [selectedClassId, setSelectedClassId] = useState<string>(classes[0]?.id || '');
  const [questionText, setQuestionText] = useState('');
  const [optA, setOptA] = useState('');
  const [optB, setOptB] = useState('');
  const [optC, setOptC] = useState('');
  const [optD, setOptD] = useState('');
  const [optE, setOptE] = useState('');
  const [correctOption, setCorrectOption] = useState<'A' | 'B' | 'C' | 'D' | 'E'>('A');
  const [scoreWeight, setScoreWeight] = useState<number>(20);

  // Bulk Input State
  const [bulkText, setBulkText] = useState('');

  // AI Generator State
  const [aiTopic, setAiTopic] = useState('');
  const [aiCount, setAiCount] = useState<number>(5);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState('');

  // Filter State
  const [filterSubject, setFilterSubject] = useState<string>('ALL');
  const [filterClass, setFilterClass] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const handleSingleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedSubjectId || !selectedClassId || !questionText.trim()) {
      alert('Silahkan isi mata pelajaran, kelas, dan pertanyaan soal!');
      return;
    }

    onAddQuestion({
      subjectId: selectedSubjectId,
      classId: selectedClassId,
      questionText: questionText.trim(),
      options: [
        { key: 'A', text: optA || 'Pilihan A' },
        { key: 'B', text: optB || 'Pilihan B' },
        { key: 'C', text: optC || 'Pilihan C' },
        { key: 'D', text: optD || 'Pilihan D' },
        { key: 'E', text: optE || 'Pilihan E' },
      ],
      correctOption,
      scoreWeight: Number(scoreWeight) || 20,
    });

    setQuestionText('');
    setOptA('');
    setOptB('');
    setOptC('');
    setOptD('');
    setOptE('');
    setSuccessMsg('Soal berhasil ditambahkan!');
    setTimeout(() => setSuccessMsg(''), 4000);
  };

  // Bulk Import Submit
  const handleBulkSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedSubjectId || !selectedClassId) {
      alert('Silahkan pilih mata pelajaran dan kelas terlebih dahulu!');
      return;
    }

    // Format expected: Soal|A|B|C|D|E|Kunci
    const lines = bulkText.split('\n').filter((l) => l.trim().length > 0);
    const parsed: Omit<QuestionItem, 'id'>[] = [];

    lines.forEach((line) => {
      const parts = line.split('|').map((p) => p.trim());
      if (parts.length >= 7) {
        const keyUpper = parts[6].toUpperCase();
        const validKey: 'A' | 'B' | 'C' | 'D' | 'E' = ['A', 'B', 'C', 'D', 'E'].includes(keyUpper)
          ? (keyUpper as 'A' | 'B' | 'C' | 'D' | 'E')
          : 'A';

        parsed.push({
          subjectId: selectedSubjectId,
          classId: selectedClassId,
          questionText: parts[0],
          options: [
            { key: 'A', text: parts[1] },
            { key: 'B', text: parts[2] },
            { key: 'C', text: parts[3] },
            { key: 'D', text: parts[4] },
            { key: 'E', text: parts[5] },
          ],
          correctOption: validKey,
          scoreWeight: 20,
        });
      }
    });

    if (parsed.length === 0) {
      alert('Format input tidak sesuai. Gunakan separator pipa (|) contoh: Pertanyaan|A|B|C|D|E|A');
      return;
    }

    onAddQuestionsBatch(parsed);
    setBulkText('');
    setSuccessMsg(`Berhasil mengimpor ${parsed.length} soal masal!`);
    setTimeout(() => setSuccessMsg(''), 4000);
  };

  // Generate Questions via Gemini AI
  const handleAiGenerate = async () => {
    if (!selectedSubjectId || !selectedClassId) {
      alert('Silahkan pilih Mata Pelajaran dan Kelas terlebih dahulu!');
      return;
    }

    const subjectObj = subjects.find((s) => s.id === selectedSubjectId);
    const classObj = classes.find((c) => c.id === selectedClassId);

    setAiLoading(true);
    setAiError('');

    try {
      const res = await fetch('/api/gemini/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          subject: subjectObj?.name || 'Umum',
          topic: aiTopic || 'Pengetahuan Umum',
          classLevel: classObj?.name || 'SMA',
          count: aiCount,
        }),
      });

      const data = await res.json();
      if (!data.success) {
        throw new Error(data.error || 'Gagal generate soal dari AI');
      }

      const generated: Omit<QuestionItem, 'id'>[] = data.questions.map((q: QuestionItem) => ({
        subjectId: selectedSubjectId,
        classId: selectedClassId,
        questionText: q.questionText,
        options: q.options,
        correctOption: q.correctOption || 'A',
        scoreWeight: q.scoreWeight || 20,
      }));

      onAddQuestionsBatch(generated);
      setSuccessMsg(`Berhasil membuat ${generated.length} soal otomatis dengan Gemini AI!`);
      setTimeout(() => setSuccessMsg(''), 5000);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Gagal memproses AI';
      setAiError(msg);
    } finally {
      setAiLoading(false);
    }
  };

  const filteredQuestions = questions.filter((q) => {
    const matchesSubject = filterSubject === 'ALL' || q.subjectId === filterSubject;
    const matchesClass = filterClass === 'ALL' || q.classId === filterClass || q.classId === 'ALL';
    const matchesSearch = q.questionText.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesSubject && matchesClass && matchesSearch;
  });

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-white p-5 rounded-2xl border border-zinc-200 shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-extrabold text-zinc-900 flex items-center space-x-2">
            <HelpCircle className="w-6 h-6 text-red-600" />
            <span>Bank Soal & Manajemen Jawaban</span>
          </h2>
          <p className="text-xs text-zinc-500 mt-1">
            Input soal secara manual, impor masal (CSV/Format Pipa), atau buat soal otomatis berbasis AI untuk mata pelajaran dan kelas.
          </p>
        </div>
        <div className="bg-red-50 text-red-700 px-3 py-1.5 rounded-xl font-bold text-xs border border-red-200">
          Total Bank Soal: {questions.length} Soal
        </div>
      </div>

      {successMsg && (
        <div className="p-3 bg-emerald-50 border border-emerald-300 text-emerald-800 text-xs font-bold rounded-xl flex items-center space-x-2 animate-fadeIn">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      {/* Target Selector (Subject & Class) */}
      <div className="bg-white p-4 rounded-2xl border border-zinc-200 shadow-sm grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-extrabold text-zinc-700 uppercase tracking-wider mb-1">
            Mata Pelajaran Target:
          </label>
          <select
            value={selectedSubjectId}
            onChange={(e) => setSelectedSubjectId(e.target.value)}
            className="w-full p-2.5 text-xs sm:text-sm bg-zinc-50 border border-zinc-300 rounded-xl focus:ring-2 focus:ring-red-600 focus:bg-white text-zinc-900 font-bold"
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
            Kelas Target:
          </label>
          <select
            value={selectedClassId}
            onChange={(e) => setSelectedClassId(e.target.value)}
            className="w-full p-2.5 text-xs sm:text-sm bg-zinc-50 border border-zinc-300 rounded-xl focus:ring-2 focus:ring-red-600 focus:bg-white text-zinc-900 font-bold"
          >
            {classes.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Input Mode Navigation Tabs */}
      <div className="flex border-b border-zinc-200 gap-2">
        <button
          onClick={() => setActiveMode('single')}
          className={`pb-2 px-4 text-xs font-extrabold border-b-2 transition-all flex items-center space-x-1.5 ${
            activeMode === 'single'
              ? 'border-red-600 text-red-600'
              : 'border-transparent text-zinc-500 hover:text-zinc-800'
          }`}
        >
          <Plus className="w-4 h-4" />
          <span>Input Manual Saja</span>
        </button>

        <button
          onClick={() => setActiveMode('bulk')}
          className={`pb-2 px-4 text-xs font-extrabold border-b-2 transition-all flex items-center space-x-1.5 ${
            activeMode === 'bulk'
              ? 'border-red-600 text-red-600'
              : 'border-transparent text-zinc-500 hover:text-zinc-800'
          }`}
        >
          <FileText className="w-4 h-4" />
          <span>Impor Teks Masal</span>
        </button>

        <button
          onClick={() => setActiveMode('ai')}
          className={`pb-2 px-4 text-xs font-extrabold border-b-2 transition-all flex items-center space-x-1.5 ${
            activeMode === 'ai'
              ? 'border-red-600 text-red-600'
              : 'border-transparent text-zinc-500 hover:text-zinc-800'
          }`}
        >
          <Sparkles className="w-4 h-4 text-amber-500" />
          <span>Generate Soal AI</span>
        </button>
      </div>

      {/* Mode 1: Single Form */}
      {activeMode === 'single' && (
        <form onSubmit={handleSingleSubmit} className="bg-white p-5 rounded-2xl border border-zinc-200 shadow-sm space-y-4">
          <div>
            <label className="block text-xs font-extrabold text-zinc-700 uppercase tracking-wider mb-1">
              Pertanyaan Soal:
            </label>
            <textarea
              value={questionText}
              onChange={(e) => setQuestionText(e.target.value)}
              rows={3}
              placeholder="Tuliskan teks pertanyaan soal..."
              className="w-full p-3 text-xs sm:text-sm bg-zinc-50 border border-zinc-300 rounded-xl focus:ring-2 focus:ring-red-600 focus:bg-white text-zinc-900 focus:outline-none"
              required
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-zinc-600 mb-1">Pilihan A:</label>
              <input
                type="text"
                value={optA}
                onChange={(e) => setOptA(e.target.value)}
                placeholder="Jawaban opsi A"
                className="w-full p-2 text-xs bg-zinc-50 border border-zinc-300 rounded-lg focus:ring-1 focus:ring-red-600"
                required
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-zinc-600 mb-1">Pilihan B:</label>
              <input
                type="text"
                value={optB}
                onChange={(e) => setOptB(e.target.value)}
                placeholder="Jawaban opsi B"
                className="w-full p-2 text-xs bg-zinc-50 border border-zinc-300 rounded-lg focus:ring-1 focus:ring-red-600"
                required
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-zinc-600 mb-1">Pilihan C:</label>
              <input
                type="text"
                value={optC}
                onChange={(e) => setOptC(e.target.value)}
                placeholder="Jawaban opsi C"
                className="w-full p-2 text-xs bg-zinc-50 border border-zinc-300 rounded-lg focus:ring-1 focus:ring-red-600"
                required
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-zinc-600 mb-1">Pilihan D:</label>
              <input
                type="text"
                value={optD}
                onChange={(e) => setOptD(e.target.value)}
                placeholder="Jawaban opsi D"
                className="w-full p-2 text-xs bg-zinc-50 border border-zinc-300 rounded-lg focus:ring-1 focus:ring-red-600"
                required
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-bold text-zinc-600 mb-1">Pilihan E:</label>
              <input
                type="text"
                value={optE}
                onChange={(e) => setOptE(e.target.value)}
                placeholder="Jawaban opsi E"
                className="w-full p-2 text-xs bg-zinc-50 border border-zinc-300 rounded-lg focus:ring-1 focus:ring-red-600"
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-zinc-100">
            <div>
              <label className="block text-xs font-extrabold text-zinc-700 uppercase tracking-wider mb-1">
                Kunci Jawaban Benar:
              </label>
              <select
                value={correctOption}
                onChange={(e) => setCorrectOption(e.target.value as 'A' | 'B' | 'C' | 'D' | 'E')}
                className="w-full p-2.5 text-xs font-bold bg-emerald-50 border border-emerald-300 text-emerald-900 rounded-xl"
              >
                <option value="A">A (Opsi Pertama)</option>
                <option value="B">B (Opsi Kedua)</option>
                <option value="C">C (Opsi Ketiga)</option>
                <option value="D">D (Opsi Keempat)</option>
                <option value="E">E (Opsi Kelima)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-extrabold text-zinc-700 uppercase tracking-wider mb-1">
                Bobot Nilai Soal:
              </label>
              <input
                type="number"
                value={scoreWeight}
                onChange={(e) => setScoreWeight(Number(e.target.value))}
                min={1}
                max={100}
                className="w-full p-2.5 text-xs font-bold bg-zinc-50 border border-zinc-300 rounded-xl"
              />
            </div>
          </div>

          <button
            type="submit"
            className="w-full py-2.5 bg-red-600 hover:bg-red-700 text-white font-extrabold text-xs rounded-xl shadow-md transition-all active:scale-95 flex items-center justify-center space-x-1.5"
          >
            <Plus className="w-4 h-4" />
            <span>SIMPAN SOAL KE BANK SOAL</span>
          </button>
        </form>
      )}

      {/* Mode 2: Bulk Import Form */}
      {activeMode === 'bulk' && (
        <form onSubmit={handleBulkSubmit} className="bg-white p-5 rounded-2xl border border-zinc-200 shadow-sm space-y-4">
          <div>
            <label className="block text-xs font-extrabold text-zinc-700 uppercase tracking-wider mb-1">
              Tempelkan Format Soal Pipa (1 Soal per Baris):
            </label>
            <p className="text-[11px] text-zinc-500 mb-2">
              Format: <code>Pertanyaan | OpsiA | OpsiB | OpsiC | OpsiD | OpsiE | Kunci(A/B/C/D/E)</code>
            </p>
            <textarea
              value={bulkText}
              onChange={(e) => setBulkText(e.target.value)}
              rows={8}
              placeholder={`Berapakah 10 + 5? | 12 | 15 | 20 | 25 | 30 | B\nSiapakah presiden pertama RI? | Soekarno | Hatta | Habibie | Jokowi | Prabowo | A`}
              className="w-full p-3 text-xs font-mono bg-zinc-50 border border-zinc-300 rounded-xl focus:ring-2 focus:ring-red-600 focus:bg-white text-zinc-900 focus:outline-none"
              required
            />
          </div>

          <button
            type="submit"
            className="w-full py-2.5 bg-red-600 hover:bg-red-700 text-white font-extrabold text-xs rounded-xl shadow-md transition-all active:scale-95 flex items-center justify-center space-x-1.5"
          >
            <FileText className="w-4 h-4" />
            <span>IMPOR SOAL TEKS MASAL</span>
          </button>
        </form>
      )}

      {/* Mode 3: AI Generator Form */}
      {activeMode === 'ai' && (
        <div className="bg-gradient-to-br from-red-50 to-amber-50/40 p-5 rounded-2xl border border-red-200 shadow-sm space-y-4">
          <div className="flex items-center space-x-2 text-red-800">
            <Sparkles className="w-5 h-5 text-amber-500 animate-spin" />
            <h3 className="text-sm font-black uppercase tracking-wider">Pembuat Soal Otomatis Berbasis Gemini AI</h3>
          </div>

          {aiError && (
            <div className="p-3 bg-red-100 border border-red-300 text-red-800 text-xs rounded-xl font-bold">
              {aiError}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-extrabold text-zinc-700 uppercase tracking-wider mb-1">
                Topik / Spesifikasi Soal:
              </label>
              <input
                type="text"
                value={aiTopic}
                onChange={(e) => setAiTopic(e.target.value)}
                placeholder="Contoh: Trigonometri & Aturan Sinus Cosinus"
                className="w-full p-2.5 text-xs bg-white border border-zinc-300 rounded-xl focus:ring-2 focus:ring-red-600"
              />
            </div>

            <div>
              <label className="block text-xs font-extrabold text-zinc-700 uppercase tracking-wider mb-1">
                Jumlah Soal Dibuat:
              </label>
              <select
                value={aiCount}
                onChange={(e) => setAiCount(Number(e.target.value))}
                className="w-full p-2.5 text-xs font-bold bg-white border border-zinc-300 rounded-xl"
              >
                <option value={3}>3 Soal</option>
                <option value={5}>5 Soal</option>
                <option value={10}>10 Soal</option>
              </select>
            </div>
          </div>

          <button
            type="button"
            onClick={handleAiGenerate}
            disabled={aiLoading}
            className="w-full py-3 bg-gradient-to-r from-red-600 via-red-700 to-amber-600 text-white font-extrabold text-xs rounded-xl shadow-md transition-all active:scale-95 flex items-center justify-center space-x-2 disabled:opacity-50"
          >
            <Sparkles className="w-4 h-4 text-amber-300" />
            <span>{aiLoading ? 'Sedang Membuat Soal AI...' : 'BUAT SOAL OTOMATIS DENGAN AI'}</span>
          </button>
        </div>
      )}

      {/* Questions Filter & List */}
      <div className="bg-white p-5 rounded-2xl border border-zinc-200 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <h3 className="text-sm font-extrabold text-zinc-800 uppercase tracking-wider flex items-center space-x-2">
            <Filter className="w-4 h-4 text-red-600" />
            <span>Daftar Soal Terdaftar ({filteredQuestions.length})</span>
          </h3>

          <div className="flex flex-wrap items-center gap-2">
            <div className="relative flex-1 sm:w-40">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Cari kata kunci..."
                className="w-full pl-7 pr-3 py-1.5 text-xs bg-zinc-50 border border-zinc-300 rounded-xl focus:ring-1 focus:ring-red-600"
              />
              <Search className="w-3.5 h-3.5 text-zinc-400 absolute left-2 top-2" />
            </div>

            <select
              value={filterSubject}
              onChange={(e) => setFilterSubject(e.target.value)}
              className="py-1.5 px-2 text-xs bg-zinc-50 border border-zinc-300 rounded-xl font-bold"
            >
              <option value="ALL">Semua Mapel</option>
              {subjects.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>

            <select
              value={filterClass}
              onChange={(e) => setFilterClass(e.target.value)}
              className="py-1.5 px-2 text-xs bg-zinc-50 border border-zinc-300 rounded-xl font-bold"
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

        {filteredQuestions.length === 0 ? (
          <div className="p-8 text-center text-zinc-400 text-xs italic bg-zinc-50 rounded-xl border border-dashed border-zinc-200">
            Belum ada soal terdaftar untuk filter ini.
          </div>
        ) : (
          <div className="space-y-3">
            {filteredQuestions.map((q, idx) => {
              const subjectName = subjects.find((s) => s.id === q.subjectId)?.name || 'Umum';
              const className = classes.find((c) => c.id === q.classId)?.name || 'Semua Kelas';

              return (
                <div key={q.id} className="p-4 bg-zinc-50 border border-zinc-200 rounded-xl space-y-2 relative hover:border-red-300 transition-all">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center space-x-2">
                      <span className="bg-red-600 text-white font-black text-xs px-2 py-0.5 rounded-lg">
                        Soal #{idx + 1}
                      </span>
                      <span className="bg-zinc-200 text-zinc-800 font-bold text-[11px] px-2 py-0.5 rounded">
                        Mapel: {subjectName}
                      </span>
                      <span className="bg-red-100 text-red-800 font-bold text-[11px] px-2 py-0.5 rounded">
                        Kelas: {className}
                      </span>
                      <span className="bg-amber-100 text-amber-800 font-bold text-[11px] px-2 py-0.5 rounded">
                        Bobot: {q.scoreWeight} Poin
                      </span>
                    </div>

                    <button
                      onClick={() => onDeleteQuestion(q.id)}
                      className="p-1 text-zinc-400 hover:text-red-600 hover:bg-red-100 rounded-lg transition-colors"
                      title="Hapus Soal"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  <p className="text-xs sm:text-sm font-bold text-zinc-900">{q.questionText}</p>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2 pt-2">
                    {q.options.map((opt) => {
                      const isCorrect = opt.key === q.correctOption;
                      return (
                        <div
                          key={opt.key}
                          className={`p-2 rounded-lg text-xs font-semibold border ${
                            isCorrect
                              ? 'bg-emerald-100 border-emerald-400 text-emerald-900 font-extrabold'
                              : 'bg-white border-zinc-200 text-zinc-700'
                          }`}
                        >
                          <span className="font-bold mr-1">{opt.key}.</span> {opt.text}
                          {isCorrect && <span className="ml-1 text-emerald-700 font-black">✓ KUNCI</span>}
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
