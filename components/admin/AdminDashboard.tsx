'use client';

import React, { useState } from 'react';
import {
  LayoutDashboard,
  Layers,
  Users,
  BookOpen,
  HelpCircle,
  Clock,
  Award,
  Settings,
  ShieldAlert,
  AlertTriangle,
} from 'lucide-react';
import { AdminCredentials, ClassItem, ExamResultItem, ExamSettings, QuestionItem, StudentItem, SubjectItem } from '@/lib/types';
import { ClassManager } from './ClassManager';
import { StudentManager } from './StudentManager';
import { SubjectManager } from './SubjectManager';
import { QuestionManager } from './QuestionManager';
import { ExamTimerManager } from './ExamTimerManager';
import { ExamResultsViewer } from './ExamResultsViewer';
import { AdminAccountSettings } from './AdminAccountSettings';

interface AdminDashboardProps {
  admin: AdminCredentials;
  classes: ClassItem[];
  students: StudentItem[];
  subjects: SubjectItem[];
  questions: QuestionItem[];
  exams: ExamSettings[];
  results: ExamResultItem[];
  onAddClasses: (names: string[]) => void;
  onDeleteClass: (id: string) => void;
  onAddStudents: (newStudents: Omit<StudentItem, 'id' | 'createdAt'>[]) => void;
  onUnblockStudent: (studentId: string) => void;
  onDeleteStudent: (studentId: string) => void;
  onAddSubjects: (names: string[]) => void;
  onDeleteSubject: (id: string) => void;
  onAddQuestion: (q: Omit<QuestionItem, 'id'>) => void;
  onAddQuestionsBatch: (qList: Omit<QuestionItem, 'id'>[]) => void;
  onDeleteQuestion: (id: string) => void;
  onSaveExam: (exam: ExamSettings) => void;
  onToggleActiveExam: (id: string) => void;
  onDeleteExam: (id: string) => void;
  onUpdateAdminCredentials: (creds: AdminCredentials) => void;
}

type AdminTab =
  | 'overview'
  | 'classes'
  | 'students'
  | 'subjects'
  | 'questions'
  | 'exams'
  | 'results'
  | 'settings';

export const AdminDashboard: React.FC<AdminDashboardProps> = ({
  admin,
  classes,
  students,
  subjects,
  questions,
  exams,
  results,
  onAddClasses,
  onDeleteClass,
  onAddStudents,
  onUnblockStudent,
  onDeleteStudent,
  onAddSubjects,
  onDeleteSubject,
  onAddQuestion,
  onAddQuestionsBatch,
  onDeleteQuestion,
  onSaveExam,
  onToggleActiveExam,
  onDeleteExam,
  onUpdateAdminCredentials,
}) => {
  const [activeTab, setActiveTab] = useState<AdminTab>('overview');

  const totalViolations = students.reduce((acc, curr) => acc + curr.violationCount, 0);
  const totalBlocked = students.filter((s) => s.isBlocked).length;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
      {/* Navigation Bar / Tabs */}
      <div className="bg-white p-2 rounded-2xl border border-zinc-200 shadow-sm overflow-x-auto flex space-x-1">
        <button
          onClick={() => setActiveTab('overview')}
          className={`flex items-center space-x-1.5 px-3.5 py-2 text-xs font-extrabold rounded-xl transition-all whitespace-nowrap ${
            activeTab === 'overview'
              ? 'bg-red-600 text-white shadow-sm'
              : 'text-zinc-600 hover:text-red-600 hover:bg-zinc-100'
          }`}
        >
          <LayoutDashboard className="w-4 h-4" />
          <span>Ringkasan</span>
        </button>

        <button
          onClick={() => setActiveTab('classes')}
          className={`flex items-center space-x-1.5 px-3.5 py-2 text-xs font-extrabold rounded-xl transition-all whitespace-nowrap ${
            activeTab === 'classes'
              ? 'bg-red-600 text-white shadow-sm'
              : 'text-zinc-600 hover:text-red-600 hover:bg-zinc-100'
          }`}
        >
          <Layers className="w-4 h-4" />
          <span>Input Kelas</span>
        </button>

        <button
          onClick={() => setActiveTab('students')}
          className={`flex items-center space-x-1.5 px-3.5 py-2 text-xs font-extrabold rounded-xl transition-all whitespace-nowrap ${
            activeTab === 'students'
              ? 'bg-red-600 text-white shadow-sm'
              : 'text-zinc-600 hover:text-red-600 hover:bg-zinc-100'
          }`}
        >
          <Users className="w-4 h-4" />
          <span>Input Siswa</span>
        </button>

        <button
          onClick={() => setActiveTab('subjects')}
          className={`flex items-center space-x-1.5 px-3.5 py-2 text-xs font-extrabold rounded-xl transition-all whitespace-nowrap ${
            activeTab === 'subjects'
              ? 'bg-red-600 text-white shadow-sm'
              : 'text-zinc-600 hover:text-red-600 hover:bg-zinc-100'
          }`}
        >
          <BookOpen className="w-4 h-4" />
          <span>Input Mapel</span>
        </button>

        <button
          onClick={() => setActiveTab('questions')}
          className={`flex items-center space-x-1.5 px-3.5 py-2 text-xs font-extrabold rounded-xl transition-all whitespace-nowrap ${
            activeTab === 'questions'
              ? 'bg-red-600 text-white shadow-sm'
              : 'text-zinc-600 hover:text-red-600 hover:bg-zinc-100'
          }`}
        >
          <HelpCircle className="w-4 h-4" />
          <span>Soal & Jawaban</span>
        </button>

        <button
          onClick={() => setActiveTab('exams')}
          className={`flex items-center space-x-1.5 px-3.5 py-2 text-xs font-extrabold rounded-xl transition-all whitespace-nowrap ${
            activeTab === 'exams'
              ? 'bg-red-600 text-white shadow-sm'
              : 'text-zinc-600 hover:text-red-600 hover:bg-zinc-100'
          }`}
        >
          <Clock className="w-4 h-4" />
          <span>Waktu Ujian</span>
        </button>

        <button
          onClick={() => setActiveTab('results')}
          className={`flex items-center space-x-1.5 px-3.5 py-2 text-xs font-extrabold rounded-xl transition-all whitespace-nowrap ${
            activeTab === 'results'
              ? 'bg-red-600 text-white shadow-sm'
              : 'text-zinc-600 hover:text-red-600 hover:bg-zinc-100'
          }`}
        >
          <Award className="w-4 h-4" />
          <span>Hasil Ujian</span>
        </button>

        <button
          onClick={() => setActiveTab('settings')}
          className={`flex items-center space-x-1.5 px-3.5 py-2 text-xs font-extrabold rounded-xl transition-all whitespace-nowrap ${
            activeTab === 'settings'
              ? 'bg-red-600 text-white shadow-sm'
              : 'text-zinc-600 hover:text-red-600 hover:bg-zinc-100'
          }`}
        >
          <Settings className="w-4 h-4" />
          <span>Akun Admin</span>
        </button>
      </div>

      {/* Tab Content Rendering */}
      {activeTab === 'overview' && (
        <div className="space-y-6">
          {/* Welcome Card */}
          <div className="bg-gradient-to-r from-red-700 via-red-600 to-red-800 rounded-2xl p-6 text-white shadow-lg relative overflow-hidden">
            <div className="relative z-10 space-y-2">
              <span className="bg-white/20 text-white text-xs px-2.5 py-0.5 rounded-full font-bold uppercase tracking-wider">
                PANEL KONTROL ADMINISTRATOR
              </span>
              <h2 className="text-2xl sm:text-3xl font-black tracking-tight">
                Selamat Datang, {admin.username}!
              </h2>
              <p className="text-xs sm:text-sm text-red-100 max-w-2xl">
                Kelola data kelas, siswa, mata pelajaran, bank soal, jadwal waktu ujian, dan pantau deteksi kecurangan secara real-time.
              </p>
            </div>
          </div>

          {/* Metric Cards Grid */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white p-4 rounded-2xl border border-zinc-200 shadow-sm flex items-center space-x-3">
              <div className="p-3 bg-red-100 text-red-700 rounded-xl">
                <Users className="w-6 h-6" />
              </div>
              <div>
                <p className="text-[11px] font-bold text-zinc-500 uppercase">Total Siswa</p>
                <p className="text-xl font-black text-zinc-900">{students.length} Siswa</p>
              </div>
            </div>

            <div className="bg-white p-4 rounded-2xl border border-zinc-200 shadow-sm flex items-center space-x-3">
              <div className="p-3 bg-red-100 text-red-700 rounded-xl">
                <Layers className="w-6 h-6" />
              </div>
              <div>
                <p className="text-[11px] font-bold text-zinc-500 uppercase">Total Kelas</p>
                <p className="text-xl font-black text-zinc-900">{classes.length} Kelas</p>
              </div>
            </div>

            <div className="bg-white p-4 rounded-2xl border border-zinc-200 shadow-sm flex items-center space-x-3">
              <div className="p-3 bg-red-100 text-red-700 rounded-xl">
                <BookOpen className="w-6 h-6" />
              </div>
              <div>
                <p className="text-[11px] font-bold text-zinc-500 uppercase">Total Mapel</p>
                <p className="text-xl font-black text-zinc-900">{subjects.length} Mapel</p>
              </div>
            </div>

            <div className="bg-white p-4 rounded-2xl border border-zinc-200 shadow-sm flex items-center space-x-3">
              <div className="p-3 bg-red-100 text-red-700 rounded-xl">
                <HelpCircle className="w-6 h-6" />
              </div>
              <div>
                <p className="text-[11px] font-bold text-zinc-500 uppercase">Bank Soal</p>
                <p className="text-xl font-black text-zinc-900">{questions.length} Soal</p>
              </div>
            </div>
          </div>

          {/* Anti-Cheating System Warning Stats */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-amber-50 p-5 rounded-2xl border border-amber-200 flex items-start space-x-4">
              <div className="p-3 bg-amber-600 text-white rounded-xl flex-shrink-0">
                <AlertTriangle className="w-6 h-6" />
              </div>
              <div>
                <h4 className="font-extrabold text-amber-900 text-sm">Peringatan 1 (Auto Logout)</h4>
                <p className="text-xs text-amber-800 mt-1">
                  Siswa yang terdeteksi berpindah tab / layar kecil / split screen akan langsung ter-logout otomatis.
                </p>
                <div className="mt-2 text-xs font-black text-amber-900">
                  Total Terdeteksi: {totalViolations} Kali
                </div>
              </div>
            </div>

            <div className="bg-red-50 p-5 rounded-2xl border border-red-200 flex items-start space-x-4">
              <div className="p-3 bg-red-600 text-white rounded-xl flex-shrink-0">
                <ShieldAlert className="w-6 h-6" />
              </div>
              <div>
                <h4 className="font-extrabold text-red-900 text-sm">Peringatan 2 (Akun Diblokir)</h4>
                <p className="text-xs text-red-800 mt-1">
                  Pelanggaran kedua kalinya akan menyebabkan akun siswa terblokir permanen hingga admin melakukan unblock.
                </p>
                <div className="mt-2 text-xs font-black text-red-900">
                  Total Siswa Terblokir: {totalBlocked} Siswa
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'classes' && (
        <ClassManager classes={classes} onAddClasses={onAddClasses} onDeleteClass={onDeleteClass} />
      )}

      {activeTab === 'students' && (
        <StudentManager
          students={students}
          classes={classes}
          onAddStudents={onAddStudents}
          onUnblockStudent={onUnblockStudent}
          onDeleteStudent={onDeleteStudent}
        />
      )}

      {activeTab === 'subjects' && (
        <SubjectManager
          subjects={subjects}
          onAddSubjects={onAddSubjects}
          onDeleteSubject={onDeleteSubject}
        />
      )}

      {activeTab === 'questions' && (
        <QuestionManager
          questions={questions}
          subjects={subjects}
          classes={classes}
          onAddQuestion={onAddQuestion}
          onAddQuestionsBatch={onAddQuestionsBatch}
          onDeleteQuestion={onDeleteQuestion}
        />
      )}

      {activeTab === 'exams' && (
        <ExamTimerManager
          exams={exams}
          subjects={subjects}
          classes={classes}
          onSaveExam={onSaveExam}
          onToggleActive={onToggleActiveExam}
          onDeleteExam={onDeleteExam}
        />
      )}

      {activeTab === 'results' && (
        <ExamResultsViewer
          results={results}
          students={students}
          classes={classes}
          subjects={subjects}
        />
      )}

      {activeTab === 'settings' && (
        <AdminAccountSettings admin={admin} onUpdateCredentials={onUpdateAdminCredentials} />
      )}
    </div>
  );
};
