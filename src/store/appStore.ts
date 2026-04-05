import { User, Term, Subject, Feedback } from '../types';

// ─── Seed Data ────────────────────────────────────────────────────────────────

const seedUsers: User[] = [
  {
    id: 'u1',
    name: 'Super Admin',
    email: 'admin@college.edu',
    password: 'admin123',
    role: 'admin',
    department: 'Administration',
    isActive: true,
    createdAt: '2024-01-01',
  },
  {
    id: 'u2',
    name: 'Dr. Alice Smith',
    email: 'alice@college.edu',
    password: 'faculty123',
    role: 'faculty',
    department: 'Computer Science',
    isActive: true,
    createdAt: '2024-01-02',
  },
  {
    id: 'u3',
    name: 'Prof. Bob Johnson',
    email: 'bob@college.edu',
    password: 'faculty123',
    role: 'faculty',
    department: 'Computer Science',
    isActive: true,
    createdAt: '2024-01-02',
  },
  {
    id: 'u4',
    name: 'Dr. Carol Williams',
    email: 'carol@college.edu',
    password: 'faculty123',
    role: 'faculty',
    department: 'Mathematics',
    isActive: true,
    createdAt: '2024-01-03',
  },
  {
    id: 'u5',
    name: 'John Student',
    email: 'john@student.edu',
    password: 'student123',
    role: 'student',
    department: 'Computer Science',
    isActive: true,
    createdAt: '2024-01-10',
  },
  {
    id: 'u6',
    name: 'Jane Student',
    email: 'jane@student.edu',
    password: 'student123',
    role: 'student',
    department: 'Computer Science',
    isActive: true,
    createdAt: '2024-01-11',
  },
];

const seedTerms: Term[] = [
  {
    id: 't1',
    name: 'Term 1 – Jan to Mar 2024',
    startDate: '2024-01-01',
    endDate: '2024-03-31',
    isActive: false,
    createdAt: '2023-12-01',
  },
  {
    id: 't2',
    name: 'Term 2 – Apr to Jun 2024',
    startDate: '2024-04-01',
    endDate: '2024-06-30',
    isActive: true,
    createdAt: '2024-03-15',
  },
  {
    id: 't3',
    name: 'Term 3 – Jul to Sep 2024',
    startDate: '2024-07-01',
    endDate: '2024-09-30',
    isActive: false,
    createdAt: '2024-06-20',
  },
];

const seedSubjects: Subject[] = [
  {
    id: 's1',
    name: 'Data Structures',
    code: 'CS201',
    termId: 't2',
    facultyId: 'u2',
    department: 'Computer Science',
    createdAt: '2024-04-01',
  },
  {
    id: 's2',
    name: 'Operating Systems',
    code: 'CS301',
    termId: 't2',
    facultyId: 'u3',
    department: 'Computer Science',
    createdAt: '2024-04-01',
  },
  {
    id: 's3',
    name: 'Discrete Mathematics',
    code: 'MA201',
    termId: 't2',
    facultyId: 'u4',
    department: 'Mathematics',
    createdAt: '2024-04-01',
  },
  {
    id: 's4',
    name: 'Database Management',
    code: 'CS401',
    termId: 't1',
    facultyId: 'u2',
    department: 'Computer Science',
    createdAt: '2024-01-05',
  },
];

const seedFeedbacks: Feedback[] = [
  {
    id: 'f1',
    studentId: 'u5',
    studentName: 'John Student',
    studentEmail: 'john@student.edu',
    subjectId: 's1',
    termId: 't2',
    facultyId: 'u2',
    rating: 5,
    goodPoints: 'Very clear explanations and well-structured lectures.',
    badPoints: 'Sometimes lectures go a bit fast.',
    suggestions: 'Please provide more practice problems.',
    submittedAt: '2024-05-10T10:30:00Z',
  },
  {
    id: 'f2',
    studentId: 'u6',
    studentName: 'Jane Student',
    studentEmail: 'jane@student.edu',
    subjectId: 's1',
    termId: 't2',
    facultyId: 'u2',
    rating: 4,
    goodPoints: 'Good use of real-world examples.',
    badPoints: 'Lab sessions need better management.',
    suggestions: 'Weekly quizzes would help retention.',
    submittedAt: '2024-05-12T09:00:00Z',
  },
  {
    id: 'f3',
    studentId: 'u5',
    studentName: 'John Student',
    studentEmail: 'john@student.edu',
    subjectId: 's2',
    termId: 't2',
    facultyId: 'u3',
    rating: 3,
    goodPoints: 'Content is comprehensive.',
    badPoints: 'Hard to follow the slides.',
    suggestions: 'Slides should be simplified.',
    submittedAt: '2024-05-15T11:00:00Z',
  },
  {
    id: 'f4',
    studentId: 'u6',
    studentName: 'Jane Student',
    studentEmail: 'jane@student.edu',
    subjectId: 's3',
    termId: 't2',
    facultyId: 'u4',
    rating: 4,
    goodPoints: 'Very engaging and interactive classes.',
    badPoints: 'Could use more visual aids.',
    suggestions: 'Add more group activities.',
    submittedAt: '2024-05-18T14:00:00Z',
  },
];

// ─── Storage Helpers ──────────────────────────────────────────────────────────

const KEYS = {
  users: 'asfs_users',
  terms: 'asfs_terms',
  subjects: 'asfs_subjects',
  feedbacks: 'asfs_feedbacks',
  currentUser: 'asfs_currentUser',
};

function load<T>(key: string, seed: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) {
      localStorage.setItem(key, JSON.stringify(seed));
      return seed;
    }
    return JSON.parse(raw) as T;
  } catch {
    return seed;
  }
}

function save<T>(key: string, data: T): void {
  localStorage.setItem(key, JSON.stringify(data));
}

// ─── Store ────────────────────────────────────────────────────────────────────

export const store = {
  // Users
  getUsers: (): User[] => load<User[]>(KEYS.users, seedUsers),
  saveUsers: (users: User[]) => save(KEYS.users, users),

  // Terms
  getTerms: (): Term[] => load<Term[]>(KEYS.terms, seedTerms),
  saveTerms: (terms: Term[]) => save(KEYS.terms, terms),

  // Subjects
  getSubjects: (): Subject[] => load<Subject[]>(KEYS.subjects, seedSubjects),
  saveSubjects: (subjects: Subject[]) => save(KEYS.subjects, subjects),

  // Feedbacks
  getFeedbacks: (): Feedback[] => load<Feedback[]>(KEYS.feedbacks, seedFeedbacks),
  saveFeedbacks: (feedbacks: Feedback[]) => save(KEYS.feedbacks, feedbacks),

  // Current User Session
  getCurrentUser: (): User | null => {
    try {
      const raw = localStorage.getItem(KEYS.currentUser);
      return raw ? (JSON.parse(raw) as User) : null;
    } catch {
      return null;
    }
  },
  setCurrentUser: (user: User | null) => {
    if (user) {
      localStorage.setItem(KEYS.currentUser, JSON.stringify(user));
    } else {
      localStorage.removeItem(KEYS.currentUser);
    }
  },

  // Auth
  login: (email: string, password: string): User | null => {
    const users = load<User[]>(KEYS.users, seedUsers);
    const user = users.find(
      (u) => u.email === email && u.password === password && u.isActive
    );
    if (user) {
      save(KEYS.currentUser, user);
    }
    return user || null;
  },

  logout: () => {
    localStorage.removeItem(KEYS.currentUser);
  },

  // Generate IDs
  generateId: (prefix: string): string =>
    `${prefix}_${Date.now()}_${Math.random().toString(36).substr(2, 6)}`,
};
