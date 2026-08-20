'use client';

import React, { useState, useEffect } from 'react';
import { Navbar } from '@/components/Navbar';
import { LoginForm } from '@/components/auth/LoginForm';
import { AdminDashboard } from '@/components/admin/AdminDashboard';
import { SiswaDashboard } from '@/components/siswa/SiswaDashboard';
import { ExamLobby } from '@/components/siswa/ExamLobby';
import { ExamInterface } from '@/components/siswa/ExamInterface';
import {
  AdminCredentials,
  AppSession,
  ClassItem,
  ExamResultItem,
  ExamSettings,
  QuestionItem,
  StudentItem,
  SubjectItem,
} from '@/lib/types';
import {
  defaultData,
  getSession,
  getStoredData,
  saveSession,
  clearSession,
  saveStoredData,
  StorageData,
} from '@/lib/storage';

export default function Home() {
  const [data, setData] = useState<StorageData>(() => getStoredData());
  const [session, setSession] = useState<AppSession | null>(() => getSession());
  const [isLoaded, setIsLoaded] = useState(true);

  // Student exam flow state
  const [activeExam, setActiveExam] = useState<ExamSettings | null>(null);
  const [examState, setExamState] = useState<'none' | 'lobby' | 'taking'>('none');

  // Sync data to localStorage
  const updateAndSaveData = (updater: (prev: StorageData) => StorageData) => {
    setData((prev) => {
      const updated = updater(prev);
      saveStoredData(updated);
      return updated;
    });
  };

  // Login handler
  const handleLoginSuccess = (newSession: AppSession) => {
    setSession(newSession);
    saveSession(newSession);
  };

  // Logout handler
  const handleLogout = () => {
    setSession(null);
    clearSession();
    setActiveExam(null);
    setExamState('none');
  };

  // ================= ADMIN HANDLERS =================
  const handleAddClasses = (names: string[]) => {
    updateAndSaveData((prev) => {
      const newClasses: ClassItem[] = names.map((name, i) => ({
        id: `c-${Date.now()}-${i}`,
        name,
        createdAt: new Date().toISOString(),
      }));
      return {
        ...prev,
        classes: [...prev.classes, ...newClasses],
      };
    });
  };

  const handleDeleteClass = (id: string) => {
    updateAndSaveData((prev) => ({
      ...prev,
      classes: prev.classes.filter((c) => c.id !== id),
    }));
  };

  const handleAddStudents = (newStudents: Omit<StudentItem, 'id' | 'createdAt'>[]) => {
    updateAndSaveData((prev) => {
      const created: StudentItem[] = newStudents.map((s, i) => ({
        ...s,
        id: `s-${Date.now()}-${i}`,
        createdAt: new Date().toISOString(),
      }));
      return {
        ...prev,
        students: [...prev.students, ...created],
      };
    });
  };

  const handleUnblockStudent = (studentId: string) => {
    updateAndSaveData((prev) => ({
      ...prev,
      students: prev.students.map((s) => {
        if (s.id === studentId) {
          return {
            ...s,
            isBlocked: false,
            violationCount: 0,
          };
        }
        return s;
      }),
    }));
  };

  const handleDeleteStudent = (studentId: string) => {
    updateAndSaveData((prev) => ({
      ...prev,
      students: prev.students.filter((s) => s.id !== studentId),
    }));
  };

  const handleAddSubjects = (names: string[]) => {
    updateAndSaveData((prev) => {
      const created: SubjectItem[] = names.map((name, i) => ({
        id: `subj-${Date.now()}-${i}`,
        name,
        createdAt: new Date().toISOString(),
      }));
      return {
        ...prev,
        subjects: [...prev.subjects, ...created],
      };
    });
  };

  const handleDeleteSubject = (id: string) => {
    updateAndSaveData((prev) => ({
      ...prev,
      subjects: prev.subjects.filter((s) => s.id !== id),
    }));
  };

  const handleAddQuestion = (q: Omit<QuestionItem, 'id'>) => {
    updateAndSaveData((prev) => ({
      ...prev,
      questions: [...prev.questions, { ...q, id: `q-${Date.now()}` }],
    }));
  };

  const handleAddQuestionsBatch = (qList: Omit<QuestionItem, 'id'>[]) => {
    updateAndSaveData((prev) => {
      const created = qList.map((q, i) => ({ ...q, id: `q-${Date.now()}-${i}` }));
      return {
        ...prev,
        questions: [...prev.questions, ...created],
      };
    });
  };

  const handleDeleteQuestion = (id: string) => {
    updateAndSaveData((prev) => ({
      ...prev,
      questions: prev.questions.filter((q) => q.id !== id),
    }));
  };

  const handleSaveExam = (exam: ExamSettings) => {
    updateAndSaveData((prev) => ({
      ...prev,
      exams: [...prev.exams.filter((e) => e.id !== exam.id), exam],
    }));
  };

  const handleToggleActiveExam = (id: string) => {
    updateAndSaveData((prev) => ({
      ...prev,
      exams: prev.exams.map((e) => (e.id === id ? { ...e, isActive: !e.isActive } : e)),
    }));
  };

  const handleDeleteExam = (id: string) => {
    updateAndSaveData((prev) => ({
      ...prev,
      exams: prev.exams.filter((e) => e.id !== id),
    }));
  };

  const handleUpdateAdminCredentials = (newCreds: AdminCredentials) => {
    updateAndSaveData((prev) => ({
      ...prev,
      admin: newCreds,
    }));
    if (session && session.role === 'admin') {
      setSession({
        ...session,
        user: { ...session.user, username: newCreds.username },
      });
    }
  };

  // ================= STUDENT EXAM HANDLERS =================
  const handleSelectExamForStudent = (exam: ExamSettings) => {
    setActiveExam(exam);
    setExamState('lobby');
  };

  const handleStartExamFromLobby = () => {
    setExamState('taking');
  };

  const handleSubmitExamResult = (result: Omit<ExamResultItem, 'id'>) => {
    updateAndSaveData((prev) => ({
      ...prev,
      results: [{ ...result, id: `res-${Date.now()}` }, ...prev.results],
    }));
    setActiveExam(null);
    setExamState('none');
  };

  // Anti-Cheating Violation Record Handler
  const handleCheatingViolation = (studentId: string, violationNum: 1 | 2, reason: string) => {
    updateAndSaveData((prev) => ({
      ...prev,
      students: prev.students.map((s) => {
        if (s.id === studentId) {
          const isBlocked = violationNum >= 2;
          return {
            ...s,
            violationCount: violationNum,
            isBlocked,
            violationLogs: [
              ...(s.violationLogs || []),
              {
                timestamp: new Date().toISOString(),
                reason,
                violationNumber: violationNum,
              },
            ],
          };
        }
        return s;
      }),
    }));
  };

  // Immediate Logout on Cheating
  const handleCheatingLogout = () => {
    handleLogout();
  };

  if (!isLoaded) {
    return (
      <div className="min-h-screen bg-zinc-950 flex flex-col items-center justify-center text-white space-y-4">
        <div className="w-12 h-12 border-4 border-red-600 border-t-transparent rounded-full animate-spin"></div>
        <p className="text-xs font-mono font-bold text-red-500">Memuat Portal Ujian Anti Nyontek...</p>
      </div>
    );
  }

  // Find active student data
  const currentStudent =
    session?.role === 'siswa'
      ? data.students.find((s) => s.id === session.user.id) || {
          id: session.user.id,
          name: session.user.name,
          classId: session.user.classId || '',
          className: session.user.className || 'Kelas',
          username: session.user.username,
          password: 'siswa123',
          violationCount: 0,
          isBlocked: false,
          createdAt: new Date().toISOString(),
          violationLogs: [],
        }
      : null;

  return (
    <div className="min-h-screen bg-zinc-50 font-sans text-zinc-900 selection:bg-red-600 selection:text-white">
      {/* Hide Navbar during active exam taking */}
      {examState !== 'taking' && (
        <Navbar session={session} onLogout={handleLogout} />
      )}

      {!session ? (
        <LoginForm data={data} onLoginSuccess={handleLoginSuccess} />
      ) : session.role === 'admin' ? (
        <AdminDashboard
          admin={data.admin}
          classes={data.classes}
          students={data.students}
          subjects={data.subjects}
          questions={data.questions}
          exams={data.exams}
          results={data.results}
          onAddClasses={handleAddClasses}
          onDeleteClass={handleDeleteClass}
          onAddStudents={handleAddStudents}
          onUnblockStudent={handleUnblockStudent}
          onDeleteStudent={handleDeleteStudent}
          onAddSubjects={handleAddSubjects}
          onDeleteSubject={handleDeleteSubject}
          onAddQuestion={handleAddQuestion}
          onAddQuestionsBatch={handleAddQuestionsBatch}
          onDeleteQuestion={handleDeleteQuestion}
          onSaveExam={handleSaveExam}
          onToggleActiveExam={handleToggleActiveExam}
          onDeleteExam={handleDeleteExam}
          onUpdateAdminCredentials={handleUpdateAdminCredentials}
        />
      ) : (
        /* Siswa View */
        <>
          {examState === 'none' && currentStudent && (
            <SiswaDashboard
              student={currentStudent}
              exams={data.exams}
              subjects={data.subjects}
              questions={data.questions}
              results={data.results}
              onSelectExam={handleSelectExamForStudent}
            />
          )}

          {examState === 'lobby' && activeExam && (
            <ExamLobby
              exam={activeExam}
              subject={data.subjects.find((s) => s.id === activeExam.subjectId)}
              questionCount={
                data.questions.filter(
                  (q) =>
                    q.subjectId === activeExam.subjectId &&
                    (q.classId === activeExam.classId || q.classId === 'ALL')
                ).length
              }
              onStartExam={handleStartExamFromLobby}
              onCancel={() => {
                setActiveExam(null);
                setExamState('none');
              }}
            />
          )}

          {examState === 'taking' && activeExam && currentStudent && (
            <ExamInterface
              student={currentStudent}
              exam={activeExam}
              questions={data.questions.filter(
                (q) =>
                  q.subjectId === activeExam.subjectId &&
                  (q.classId === activeExam.classId || q.classId === 'ALL')
              )}
              onSubmitExam={handleSubmitExamResult}
              onCheatingViolation={handleCheatingViolation}
              onCheatingLogout={handleCheatingLogout}
            />
          )}
        </>
      )}
    </div>
  );
}
