import {
  AdminCredentials,
  ClassItem,
  ExamResultItem,
  ExamSettings,
  QuestionItem,
  StudentItem,
  SubjectItem,
} from './types';

const LOCAL_STORAGE_KEY = 'portal_ujian_anti_nyontek_v1';
const SESSION_STORAGE_KEY = 'portal_ujian_session_v1';

export interface StorageData {
  admin: AdminCredentials;
  classes: ClassItem[];
  students: StudentItem[];
  subjects: SubjectItem[];
  questions: QuestionItem[];
  exams: ExamSettings[];
  results: ExamResultItem[];
}

// Initial default seed data so the app works seamlessly on first launch!
export const defaultData: StorageData = {
  admin: {
    username: 'admin',
    password: 'admin123',
  },
  classes: [
    { id: 'c1', name: 'X IPA 1', createdAt: new Date().toISOString() },
    { id: 'c2', name: 'X IPA 2', createdAt: new Date().toISOString() },
    { id: 'c3', name: 'XI IPS 1', createdAt: new Date().toISOString() },
  ],
  students: [
    {
      id: 's1',
      name: 'Ahmad Fauzi',
      classId: 'c1',
      className: 'X IPA 1',
      username: 'ahmad.xipa1',
      password: 'siswa123',
      violationCount: 0,
      isBlocked: false,
      createdAt: new Date().toISOString(),
      violationLogs: [],
    },
    {
      id: 's2',
      name: 'Biti Nurhaliza',
      classId: 'c1',
      className: 'X IPA 1',
      username: 'biti.xipa1',
      password: 'siswa123',
      violationCount: 0,
      isBlocked: false,
      createdAt: new Date().toISOString(),
      violationLogs: [],
    },
    {
      id: 's3',
      name: 'Candra Wijaya',
      classId: 'c2',
      className: 'X IPA 2',
      username: 'candra.xipa2',
      password: 'siswa123',
      violationCount: 0,
      isBlocked: false,
      createdAt: new Date().toISOString(),
      violationLogs: [],
    },
  ],
  subjects: [
    { id: 'subj1', name: 'Matematika', createdAt: new Date().toISOString() },
    { id: 'subj2', name: 'Bahasa Indonesia', createdAt: new Date().toISOString() },
    { id: 'subj3', name: 'Fisika', createdAt: new Date().toISOString() },
  ],
  exams: [
    {
      id: 'ex1',
      title: 'Ujian Akhir Semester Matematika',
      subjectId: 'subj1',
      classId: 'c1',
      durationMinutes: 30,
      passScore: 70,
      isActive: true,
    },
    {
      id: 'ex2',
      title: 'Ujian Harian Bahasa Indonesia',
      subjectId: 'subj2',
      classId: 'c1',
      durationMinutes: 45,
      passScore: 75,
      isActive: true,
    },
    {
      id: 'ex3',
      title: 'Ujian Fisika Dasar',
      subjectId: 'subj3',
      classId: 'c2',
      durationMinutes: 60,
      passScore: 70,
      isActive: true,
    },
  ],
  questions: [
    // Matematika (subj1, c1)
    {
      id: 'q1',
      subjectId: 'subj1',
      classId: 'c1',
      questionText: 'Berapakah hasil dari 15 x 12 - 45 / 3 ?',
      options: [
        { key: 'A', text: '165' },
        { key: 'B', text: '175' },
        { key: 'C', text: '180' },
        { key: 'D', text: '155' },
        { key: 'E', text: '160' },
      ],
      correctOption: 'A',
      scoreWeight: 20,
    },
    {
      id: 'q2',
      subjectId: 'subj1',
      classId: 'c1',
      questionText: 'Jika x + 7 = 15, maka nilai x x 2 adalah...',
      options: [
        { key: 'A', text: '8' },
        { key: 'B', text: '14' },
        { key: 'C', text: '16' },
        { key: 'D', text: '12' },
        { key: 'E', text: '18' },
      ],
      correctOption: 'C',
      scoreWeight: 20,
    },
    {
      id: 'q3',
      subjectId: 'subj1',
      classId: 'c1',
      questionText: 'Akar kuadrat dari 625 adalah...',
      options: [
        { key: 'A', text: '15' },
        { key: 'B', text: '25' },
        { key: 'C', text: '35' },
        { key: 'D', text: '20' },
        { key: 'E', text: '30' },
      ],
      correctOption: 'B',
      scoreWeight: 20,
    },
    {
      id: 'q4',
      subjectId: 'subj1',
      classId: 'c1',
      questionText: 'Manakah dari bangun berikut yang memiliki 4 sisi sama panjang dan sudut siku-siku?',
      options: [
        { key: 'A', text: 'Persegi Panjang' },
        { key: 'B', text: 'Trapesium' },
        { key: 'C', text: 'Jajaran Genjang' },
        { key: 'D', text: 'Persegi' },
        { key: 'E', text: 'Layang-layang' },
      ],
      correctOption: 'D',
      scoreWeight: 20,
    },
    {
      id: 'q5',
      subjectId: 'subj1',
      classId: 'c1',
      questionText: 'Luas lingkaran dengan jari-jari 7 cm (pi = 22/7) adalah...',
      options: [
        { key: 'A', text: '154 cm²' },
        { key: 'B', text: '44 cm²' },
        { key: 'C', text: '308 cm²' },
        { key: 'D', text: '88 cm²' },
        { key: 'E', text: '176 cm²' },
      ],
      correctOption: 'A',
      scoreWeight: 20,
    },

    // Bahasa Indonesia (subj2, c1)
    {
      id: 'q6',
      subjectId: 'subj2',
      classId: 'c1',
      questionText: 'Ide pokok dari sebuah paragraf umumnya terletak pada...',
      options: [
        { key: 'A', text: 'Kalimat utama' },
        { key: 'B', text: 'Kalimat penjelas' },
        { key: 'C', text: 'Judul teks' },
        { key: 'D', text: 'Kata sifat' },
        { key: 'E', text: 'Catatan kaki' },
      ],
      correctOption: 'A',
      scoreWeight: 25,
    },
    {
      id: 'q7',
      subjectId: 'subj2',
      classId: 'c1',
      questionText: 'Teks yang menyajikan informasi berdasarkan kenyataan aktual dinamakan teks...',
      options: [
        { key: 'A', text: 'Fiksi' },
        { key: 'B', text: 'Eksplanasi/Faktual' },
        { key: 'C', text: 'Dongeng' },
        { key: 'D', text: 'Mitos' },
        { key: 'E', text: 'Legenda' },
      ],
      correctOption: 'B',
      scoreWeight: 25,
    },
  ],
  results: [],
};

// Local Storage Helper
export function getStoredData(): StorageData {
  if (typeof window === 'undefined') return defaultData;
  try {
    const raw = localStorage.getItem(LOCAL_STORAGE_KEY);
    if (!raw) {
      saveStoredData(defaultData);
      return defaultData;
    }
    const parsed = JSON.parse(raw);
    return {
      ...defaultData,
      ...parsed,
      admin: { ...defaultData.admin, ...(parsed.admin || {}) },
    };
  } catch (err) {
    console.error('Failed to load local storage data:', err);
    return defaultData;
  }
}

export function saveStoredData(data: StorageData) {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(data));
  } catch (err) {
    console.error('Failed to save local storage data:', err);
  }
}

// Helper to generate clean unique username for bulk student import
export function generateStudentUsername(name: string, className: string, existingUsernames: string[]): string {
  const cleanName = name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]/g, '');
  const cleanClass = className
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]/g, '');
  
  let baseUsername = `${cleanName || 'siswa'}.${cleanClass || 'kelas'}`;
  let finalUsername = baseUsername;
  let counter = 1;

  while (existingUsernames.includes(finalUsername)) {
    finalUsername = `${baseUsername}${counter}`;
    counter++;
  }

  return finalUsername;
}

// Session state persistence so refreshes do NOT log out the user
export function getSession() {
  if (typeof window === 'undefined') return null;
  try {
    const raw = localStorage.getItem(SESSION_STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function saveSession(session: unknown) {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(session));
  } catch (err) {
    console.error('Failed to save session:', err);
  }
}

export function clearSession() {
  if (typeof window === 'undefined') return;
  try {
    localStorage.removeItem(SESSION_STORAGE_KEY);
  } catch (err) {
    console.error('Failed to clear session:', err);
  }
}
