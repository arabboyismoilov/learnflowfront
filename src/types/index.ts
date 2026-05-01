export const TYPES_VERSION = '1.0.0';

export type UserRole = 'ADMIN' | 'TEACHER' | 'STUDENT';

export interface User {
  id: number;
  email: string;
  full_name: string;
  role: UserRole;
  is_active: boolean;
  student_code?: string;
  moodle_user_id?: number;
}

export interface Group {
  id: number;
  name: string;
  description?: string;
  student_count?: number;
}


export interface Subject {
  id: number;
  name: string;
  moodle_course_id?: number;
}

export interface Test {
  id: number;
  title: string;
  description?: string;
  subject_id: number;
  subject_name?: string;
  duration_minutes: number;
  moodle_assignment_id: number;
  question_count?: number;
}

export interface QuestionOption {
  id?: number;
  option_text: string;
  is_correct: boolean;
}

export interface Question {
  id: number;
  test_id: number;
  question_text: string;
  score: number;
  order_number?: number;
  options: QuestionOption[];
}

export interface Assignment {
  id: number;
  test_id: number;
  group_id: number;
  name?: string;
  start_time: string;
  end_time: string;
  max_attempts: number;
  passing_score: number;
  is_synced?: boolean;
  moodle_assignment_id?: number;
  test_title?: string;
  group_name?: string;
  duration_minutes?: number;
  question_count?: number;
}

export interface Attempt {
  id: number;
  test_id: number;
  assignment_id: number;
  student_id: number;
  start_time: string;
  end_time?: string;
  score?: number;
  is_submitted: boolean;
  test_title?: string;
}
