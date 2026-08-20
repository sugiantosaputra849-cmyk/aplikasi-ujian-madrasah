export type UserRole = 'admin' | 'siswa';

export interface ClassItem {
  id: string;
  name: string;
  createdAt: string;
}

export interface StudentItem {
  id: string;
  name: string;
  classId: string;
  className: string;
  username: string;
  password: 'siswa123' | string;
  violationCount: number; // 0: Normal, 1: Peringatan 1 (Auto Logout), 2+: Peringatan 2 (Diblokir)
  isBlocked: boolean;
  createdAt: string;
  violationLogs: {
    timestamp: string;
    reason: string;
    violationNumber: number;
  }[];
}

export interface SubjectItem {
  id: string;
  name: string;
  createdAt: string;
}

export interface QuestionOption {
  key: 'A' | 'B' | 'C' | 'D' | 'E';
  text: string;
}

export interface QuestionItem {
  id: string;
  subjectId: string;
  classId: string; // or 'ALL'
  questionText: string;
  options: QuestionOption[];
  correctOption: 'A' | 'B' | 'C' | 'D' | 'E';
  scoreWeight: number; // default 10
}

export interface ExamSettings {
  id: string;
  title: string;
  subjectId: string;
  classId: string;
  durationMinutes: number;
  passScore: number;
  isActive: boolean;
  startTime?: string;
  endTime?: string;
}

export interface ExamResultItem {
  id: string;
  studentId: string;
  studentName: string;
  classId: string;
  className: string;
  examId: string;
  subjectId: string;
  subjectName: string;
  score: number;
  maxScore: number;
  correctCount: number;
  wrongCount: number;
  unansweredCount: number;
  totalQuestions: number;
  violationCountAtSubmit: number;
  status: 'Lulus' | 'Tidak Lulus' | 'Didiskualifikasi' | 'Sedang Mengerjakan';
  startedAt: string;
  submittedAt?: string;
  answers: Record<string, string>; // questionId -> selectedOption ('A', 'B', etc)
  bookmarks: string[]; // array of questionIds marked 'ragu-ragu'
}

export interface AdminCredentials {
  username: string;
  password: 'admin123' | string;
  lastUpdated?: string;
}

export interface AppSession {
  role: UserRole;
  user: {
    id: string;
    username: string;
    name: string;
    classId?: string;
    className?: string;
  };
}
