export type UserRole = 'student' | 'faculty' | 'admin';

export interface User {
  id: string;
  name: string;
  email: string;
  password?: string;
  role: UserRole;
  department: string;
  isActive: boolean;
  createdAt: string;
}

export interface Term {
  id: string;
  name: string;
  startDate: string;
  endDate: string;
  isActive: boolean;
  createdAt: string;
}

export interface Subject {
  id: string;
  name: string;
  code: string;
  termId: string;
  facultyId: string;
  department: string;
  createdAt: string;
  term?: Term;
  faculty?: User;
}

export interface Feedback {
  id: string;
  studentId: string;
  subjectId: string;
  termId: string;
  facultyId: string;
  rating: number;
  goodPoints: string;
  badPoints: string;
  suggestions: string;
  complaintFlag?: boolean;
  submittedAt: string;
  studentName?: string;
  studentEmail?: string;
  student?: User;
  subject?: Subject;
  term?: Term;
  faculty?: User;
}

export interface AuthResponse {
  token: string;
  user: User;
}

export interface UserPayload {
  name: string;
  email: string;
  password?: string;
  role: UserRole;
  department: string;
  isActive: boolean;
}

export interface TermPayload {
  name: string;
  startDate: string;
  endDate: string;
  isActive: boolean;
}

export interface SubjectPayload {
  name: string;
  code: string;
  termId: string;
  facultyId: string;
  department: string;
}

export interface FeedbackPayload {
  subjectId: string;
  termId: string;
  rating: number;
  goodPoints: string;
  badPoints: string;
  suggestions: string;
  complaintFlag?: boolean;
}

export interface AdminDashboardResponse {
  counts: {
    students: number;
    faculty: number;
    admins: number;
    activeTerms: number;
    subjects: number;
    feedbacks: number;
  };
  roleDistribution: {
    students: number;
    faculty: number;
    admins: number;
  };
  subjectStats: Array<{
    id: string;
    code: string;
    name: string;
    averageRating: number;
    count: number;
  }>;
  recentFeedbacks: Array<{
    id: string;
    studentName: string;
    studentEmail: string;
    subjectId: string;
    rating: number;
    submittedAt: string;
  }>;
}
