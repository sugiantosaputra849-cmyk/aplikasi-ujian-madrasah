'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  Clock,
  ShieldAlert,
  ChevronLeft,
  ChevronRight,
  Bookmark,
  CheckCircle2,
  AlertTriangle,
  Maximize2,
  Send,
  HelpCircle,
} from 'lucide-react';
import { ExamResultItem, ExamSettings, QuestionItem, StudentItem } from '@/lib/types';
import { playCheatingWarningSound } from '@/lib/sound';

interface ExamInterfaceProps {
  student: StudentItem;
  exam: ExamSettings;
  questions: QuestionItem[];
  onSubmitExam: (result: Omit<ExamResultItem, 'id'>) => void;
  onCheatingViolation: (studentId: string, violationNumber: 1 | 2, reason: string) => void;
  onCheatingLogout: (violationNumber: 1 | 2) => void;
}

export const ExamInterface: React.FC<ExamInterfaceProps> = ({
  student,
  exam,
  questions,
  onSubmitExam,
  onCheatingViolation,
  onCheatingLogout,
}) => {
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [bookmarks, setBookmarks] = useState<Record<string, boolean>>({});
  const [timeLeft, setTimeLeft] = useState<number>(exam.durationMinutes * 60);
  const [isSubmitModalOpen, setIsSubmitModalOpen] = useState(false);
  const [isFullscreenActive, setIsFullscreenActive] = useState(true);
  const [violationWarning, setViolationWarning] = useState<string | null>(null);

  const violationTriggeredRef = useRef(false);
  const initialWindowDimensionsRef = useRef({
    width: typeof window !== 'undefined' ? window.innerWidth : 1280,
    height: typeof window !== 'undefined' ? window.innerHeight : 720,
  });

  const currentQuestion = questions[currentQuestionIndex];

  // Request Fullscreen on mount
  const requestFullscreenMode = useCallback(() => {
    try {
      const elem = document.documentElement;
      if (elem.requestFullscreen) {
        elem.requestFullscreen().catch((err) => console.warn('Fullscreen request denied:', err));
      }
    } catch (err) {
      console.warn('Fullscreen error:', err);
    }
  }, []);

  useEffect(() => {
    requestFullscreenMode();
  }, [requestFullscreenMode]);

  // Submit Exam Handler
  const handleFinalSubmit = useCallback(() => {
    let totalScore = 0;
    let maxPossibleScore = 0;
    let correctCount = 0;
    let wrongCount = 0;
    let unansweredCount = 0;

    questions.forEach((q) => {
      maxPossibleScore += q.scoreWeight || 10;
      const selected = answers[q.id];
      if (!selected) {
        unansweredCount++;
      } else if (selected === q.correctOption) {
        correctCount++;
        totalScore += q.scoreWeight || 10;
      } else {
        wrongCount++;
      }
    });

    const finalScoreScaled = Math.round((totalScore / (maxPossibleScore || 1)) * 100);
    const pass = finalScoreScaled >= exam.passScore;

    const result: Omit<ExamResultItem, 'id'> = {
      studentId: student.id,
      studentName: student.name,
      classId: student.classId,
      className: student.className,
      examId: exam.id,
      subjectId: exam.subjectId,
      subjectName: exam.title,
      score: finalScoreScaled,
      maxScore: 100,
      correctCount,
      wrongCount,
      unansweredCount,
      totalQuestions: questions.length,
      violationCountAtSubmit: student.violationCount,
      status: pass ? 'Lulus' : 'Tidak Lulus',
      startedAt: new Date().toISOString(),
      submittedAt: new Date().toISOString(),
      answers,
      bookmarks: Object.keys(bookmarks).filter((k) => bookmarks[k]),
    };

    onSubmitExam(result);
  }, [questions, answers, exam, student, bookmarks, onSubmitExam]);

  // Countdown Timer Effect
  useEffect(() => {
    if (timeLeft <= 0) {
      handleFinalSubmit();
      return;
    }

    const timer = setInterval(() => {
      setTimeLeft((prev) => prev - 1);
    }, 1000);

    return () => clearInterval(timer);
  }, [timeLeft, handleFinalSubmit]);

  // Handle Anti-Cheating Violation Event
  const triggerViolation = useCallback(
    (reason: string) => {
      if (violationTriggeredRef.current) return; // Prevent duplicate rapid triggers
      violationTriggeredRef.current = true;

      const nextViolationNum = (student.violationCount + 1) as 1 | 2;
      setViolationWarning(`PELANGGARAN KECURANGAN: ${reason}`);

      // Play audio warning speech
      playCheatingWarningSound(nextViolationNum);

      // Record in storage
      onCheatingViolation(student.id, nextViolationNum, reason);

      // Delay slightly then auto logout student
      setTimeout(() => {
        onCheatingLogout(nextViolationNum);
      }, 1500);
    },
    [student, onCheatingViolation, onCheatingLogout]
  );

  // Real-time Event Listeners for Anti-Cheating Monitoring
  useEffect(() => {
    // 1. Visibility change (Switching tab or minimizing window)
    const handleVisibilityChange = () => {
      if (document.hidden) {
        triggerViolation('Terdeteksi berpindah tab atau mengecilkan browser!');
      }
    };

    // 2. Window Blur (Opening another desktop app like WhatsApp / Calculator / PDF)
    const handleWindowBlur = () => {
      triggerViolation('Terdeteksi meninggalkan layar ujian / membuka aplikasi lain!');
    };

    // 3. Fullscreen Change
    const handleFullscreenChange = () => {
      if (!document.fullscreenElement) {
        setIsFullscreenActive(false);
        triggerViolation('Terdeteksi keluar dari Mode Layar Penuh (Fullscreen)!');
      } else {
        setIsFullscreenActive(true);
      }
    };

    // 4. Window Resize / Split Screen Detection
    const handleWindowResize = () => {
      const currentWidth = window.innerWidth;
      const currentHeight = window.innerHeight;
      const initialWidth = initialWindowDimensionsRef.current.width;
      const initialHeight = initialWindowDimensionsRef.current.height;

      // If screen width or height drops below 85% of initial size
      if (currentWidth < initialWidth * 0.85 || currentHeight < initialHeight * 0.85) {
        triggerViolation('Terdeteksi membagi layar (Split Screen) atau merubah ukuran jendela!');
      }
    };

    // 5. Block Shortcut Keys (Alt+Tab, F12, PrintScreen, Ctrl+T, Ctrl+N)
    const handleKeyDown = (e: KeyboardEvent) => {
      if (
        (e.altKey && e.key === 'Tab') ||
        (e.ctrlKey && e.key === 't') ||
        (e.ctrlKey && e.key === 'n') ||
        (e.ctrlKey && e.key === 'w') ||
        (e.ctrlKey && e.shiftKey && e.key === 'I') ||
        e.key === 'F12' ||
        e.key === 'PrintScreen'
      ) {
        e.preventDefault();
        triggerViolation(`Terdeteksi menggunakan tombol pintas terlarang (${e.key})!`);
      }
    };

    // Prevent Right Click Context Menu
    const handleContextMenu = (e: MouseEvent) => {
      e.preventDefault();
    };

    window.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('blur', handleWindowBlur);
    document.addEventListener('fullscreenchange', handleFullscreenChange);
    window.addEventListener('resize', handleWindowResize);
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('contextmenu', handleContextMenu);

    return () => {
      window.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('blur', handleWindowBlur);
      document.removeEventListener('fullscreenchange', handleFullscreenChange);
      window.removeEventListener('resize', handleWindowResize);
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('contextmenu', handleContextMenu);
    };
  }, [triggerViolation]);

  // Format Time MM:SS
  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const handleSelectOption = (optionKey: string) => {
    if (!currentQuestion) return;
    setAnswers((prev) => ({
      ...prev,
      [currentQuestion.id]: optionKey,
    }));
  };

  const toggleBookmark = () => {
    if (!currentQuestion) return;
    setBookmarks((prev) => ({
      ...prev,
      [currentQuestion.id]: !prev[currentQuestion.id],
    }));
  };

  const answeredCount = Object.keys(answers).length;

  if (!currentQuestion) {
    return (
      <div className="min-h-screen bg-zinc-900 text-white p-8 flex items-center justify-center">
        <div className="text-center space-y-4">
          <HelpCircle className="w-12 h-12 text-red-500 mx-auto" />
          <h2 className="text-xl font-bold">Tidak ada soal dalam ujian ini.</h2>
          <button onClick={handleFinalSubmit} className="px-4 py-2 bg-red-600 rounded-xl font-bold text-xs">
            Selesaikan Ujian
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 flex flex-col justify-between selection:bg-red-600 selection:text-white select-none">
      {/* Violation Alert Screen Overlay */}
      {violationWarning && (
        <div className="fixed inset-0 z-50 bg-red-950/95 backdrop-blur-md flex flex-col items-center justify-center p-6 text-center animate-pulse">
          <ShieldAlert className="w-20 h-20 text-red-500 mb-4 animate-bounce" />
          <h2 className="text-3xl font-black text-white uppercase tracking-tight">PERINGATAN KECURANGAN!</h2>
          <p className="text-base text-red-200 mt-2 max-w-lg font-bold">{violationWarning}</p>
          <p className="text-xs text-red-400 mt-4 italic font-mono">
            Sistem secara otomatis meng-keluarkan akun Anda...
          </p>
        </div>
      )}

      {/* Top Header Bar */}
      <header className="bg-zinc-900 border-b border-red-900/40 px-4 py-3 sticky top-0 z-30 flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <div className="bg-red-600 text-white font-black text-xs px-2.5 py-1 rounded-lg">
            UJIAN STRICT
          </div>
          <div className="hidden sm:block">
            <h1 className="text-sm font-extrabold text-white">{exam.title}</h1>
            <p className="text-[10px] text-zinc-400">
              Peserta: {student.name} ({student.className})
            </p>
          </div>
        </div>

        {/* Anti-Cheat Fullscreen Status Badge */}
        <div className="flex items-center space-x-3">
          {!isFullscreenActive && (
            <button
              onClick={requestFullscreenMode}
              className="px-2.5 py-1 bg-amber-500/20 text-amber-300 border border-amber-500/40 rounded-lg text-xs font-bold flex items-center space-x-1 animate-pulse"
            >
              <Maximize2 className="w-3.5 h-3.5" />
              <span>Aktifkan Fullscreen</span>
            </button>
          )}

          {/* Timer Countdown */}
          <div
            className={`flex items-center space-x-2 px-3 py-1.5 rounded-xl border font-mono font-black text-sm sm:text-base ${
              timeLeft < 300
                ? 'bg-red-900/60 text-red-400 border-red-500 animate-pulse'
                : 'bg-zinc-800 text-amber-400 border-zinc-700'
            }`}
          >
            <Clock className="w-4 h-4 text-amber-400" />
            <span>{formatTime(timeLeft)}</span>
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="max-w-7xl mx-auto w-full px-4 py-6 grid grid-cols-1 lg:grid-cols-4 gap-6 flex-1">
        {/* Left 3 Cols: Question Container */}
        <div className="lg:col-span-3 space-y-6">
          <div className="bg-zinc-900 rounded-3xl p-6 border border-zinc-800 shadow-xl space-y-6">
            {/* Question Header */}
            <div className="flex items-center justify-between border-b border-zinc-800 pb-4">
              <span className="text-xs font-extrabold text-red-500 uppercase tracking-wider">
                SOAL NO. {currentQuestionIndex + 1} DARI {questions.length}
              </span>

              <button
                onClick={toggleBookmark}
                className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                  bookmarks[currentQuestion.id]
                    ? 'bg-amber-500/20 text-amber-400 border border-amber-500/40'
                    : 'bg-zinc-800 text-zinc-400 hover:text-white'
                }`}
              >
                <Bookmark className={`w-3.5 h-3.5 ${bookmarks[currentQuestion.id] ? 'fill-amber-400' : ''}`} />
                <span>Ragu-Ragu</span>
              </button>
            </div>

            {/* Question Body */}
            <div className="text-sm sm:text-base font-medium text-zinc-100 leading-relaxed">
              {currentQuestion.questionText}
            </div>

            {/* Options List */}
            <div className="space-y-3 pt-2">
              {currentQuestion.options.map((opt) => {
                const isSelected = answers[currentQuestion.id] === opt.key;
                return (
                  <button
                    key={opt.key}
                    onClick={() => handleSelectOption(opt.key)}
                    className={`w-full p-4 rounded-2xl text-left text-xs sm:text-sm font-semibold transition-all border flex items-center space-x-3 ${
                      isSelected
                        ? 'bg-red-600 text-white border-red-500 shadow-lg scale-[1.01]'
                        : 'bg-zinc-800/80 hover:bg-zinc-800 text-zinc-200 border-zinc-700/80'
                    }`}
                  >
                    <span
                      className={`w-7 h-7 rounded-xl flex items-center justify-center font-black text-xs flex-shrink-0 ${
                        isSelected ? 'bg-white text-red-700' : 'bg-zinc-700 text-zinc-300'
                      }`}
                    >
                      {opt.key}
                    </span>
                    <span className="flex-1">{opt.text}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Bottom Navigation Controls */}
          <div className="flex items-center justify-between gap-3 bg-zinc-900 p-4 rounded-2xl border border-zinc-800">
            <button
              onClick={() => setCurrentQuestionIndex((prev) => Math.max(0, prev - 1))}
              disabled={currentQuestionIndex === 0}
              className="px-4 py-2.5 bg-zinc-800 hover:bg-zinc-700 disabled:opacity-40 text-white rounded-xl text-xs font-bold flex items-center space-x-1.5 transition-all"
            >
              <ChevronLeft className="w-4 h-4" />
              <span>Sebelumnya</span>
            </button>

            {currentQuestionIndex < questions.length - 1 ? (
              <button
                onClick={() => setCurrentQuestionIndex((prev) => Math.min(questions.length - 1, prev + 1))}
                className="px-5 py-2.5 bg-red-600 hover:bg-red-700 text-white rounded-xl text-xs font-bold flex items-center space-x-1.5 transition-all"
              >
                <span>Berikutnya</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            ) : (
              <button
                onClick={() => setIsSubmitModalOpen(true)}
                className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-extrabold flex items-center space-x-1.5 transition-all shadow-md"
              >
                <Send className="w-4 h-4" />
                <span>SELESAIKAN UJIAN</span>
              </button>
            )}
          </div>
        </div>

        {/* Right 1 Col: Question Grid Navigator */}
        <div className="lg:col-span-1 bg-zinc-900 rounded-3xl p-5 border border-zinc-800 shadow-xl space-y-4 self-start">
          <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
            <h3 className="text-xs font-extrabold uppercase text-zinc-300 tracking-wider">
              Navigasi Soal
            </h3>
            <span className="text-[11px] font-bold text-emerald-400">
              {answeredCount}/{questions.length} Dijawab
            </span>
          </div>

          {/* Question Number Buttons Grid */}
          <div className="grid grid-cols-5 gap-2 max-h-80 overflow-y-auto pr-1">
            {questions.map((q, idx) => {
              const isAnswered = !!answers[q.id];
              const isBookmarked = !!bookmarks[q.id];
              const isCurrent = idx === currentQuestionIndex;

              let btnStyle = 'bg-zinc-800 text-zinc-400 border-zinc-700';
              if (isCurrent) {
                btnStyle = 'bg-red-600 text-white font-black border-red-400 ring-2 ring-red-400/50';
              } else if (isBookmarked) {
                btnStyle = 'bg-amber-500/30 text-amber-300 border-amber-500/50 font-bold';
              } else if (isAnswered) {
                btnStyle = 'bg-emerald-600/30 text-emerald-300 border-emerald-500/40 font-bold';
              }

              return (
                <button
                  key={q.id}
                  onClick={() => setCurrentQuestionIndex(idx)}
                  className={`h-9 rounded-xl text-xs flex items-center justify-center border transition-all ${btnStyle}`}
                >
                  {idx + 1}
                </button>
              );
            })}
          </div>

          {/* Grid Legend */}
          <div className="pt-3 border-t border-zinc-800 text-[10px] space-y-1.5 text-zinc-400">
            <div className="flex items-center space-x-2">
              <span className="w-3 h-3 bg-emerald-600/40 border border-emerald-500 rounded"></span>
              <span>Sudah Dijawab</span>
            </div>
            <div className="flex items-center space-x-2">
              <span className="w-3 h-3 bg-amber-500/40 border border-amber-500 rounded"></span>
              <span>Ragu-Ragu</span>
            </div>
            <div className="flex items-center space-x-2">
              <span className="w-3 h-3 bg-zinc-800 border border-zinc-700 rounded"></span>
              <span>Belum Dijawab</span>
            </div>
          </div>

          <button
            onClick={() => setIsSubmitModalOpen(true)}
            className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-xs rounded-xl transition-all shadow-md mt-2"
          >
            SELESAIKAN UJIAN
          </button>
        </div>
      </main>

      {/* Confirmation Modal */}
      {isSubmitModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-zinc-900 border border-zinc-800 rounded-3xl max-w-md w-full p-6 space-y-5 text-center shadow-2xl">
            <CheckCircle2 className="w-12 h-12 text-emerald-500 mx-auto" />
            <div>
              <h3 className="text-lg font-black text-white">Konfirmasi Selesaikan Ujian</h3>
              <p className="text-xs text-zinc-400 mt-1">
                Anda telah menjawab <strong>{answeredCount}</strong> dari <strong>{questions.length}</strong> soal.
                {answeredCount < questions.length && (
                  <span className="block text-amber-400 font-bold mt-1">
                    ⚠️ Masih ada {questions.length - answeredCount} soal yang belum dijawab!
                  </span>
                )}
              </p>
            </div>

            <div className="flex gap-3 pt-2">
              <button
                onClick={() => setIsSubmitModalOpen(false)}
                className="flex-1 py-2.5 bg-zinc-800 hover:bg-zinc-700 text-zinc-300 font-bold text-xs rounded-xl"
              >
                Kembali Periksa
              </button>
              <button
                onClick={handleFinalSubmit}
                className="flex-1 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-xs rounded-xl shadow-md"
              >
                KIRIM JAWABAN
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
