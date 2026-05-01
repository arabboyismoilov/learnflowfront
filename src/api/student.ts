import apiClient from './client';

export interface Group {
  id: number;
  name: string;
  description: string;
  created_by: number;
  student_count: number;
}

export interface TestAssignmentResponse {
  id: number;
  test_id: number;
  test_title: string;
  group_id: number;
  group_name: string;
  start_time: string;
  end_time: string;
  duration_minutes: number;
  passing_score: number;
  question_count: number;
  max_attempts: number;
  name?: string;
}

export interface RemainingAttemptsResponse {
  max_attempts: number;
  used_attempts: number;
  remaining_attempts: number;
}

export interface QuestionOption {
  id: number;
  option_text: string;
}

export interface Question {
  id: number;
  question_text: string;
  options: QuestionOption[];
}

export interface StudentAssignmentFull {
  id: number;
  test_title: string;
  group_name: string;
  start_time: string;
  end_time: string;
  duration_minutes: number;
  passing_score: number;
  test: {
    id: number;
    title: string;
    questions: Question[];
  };
}

export interface AttemptAnswer {
  id: number;
  question_id: number;
  selected_option_id: number;
  is_correct?: boolean;
  question_text?: string;
  selected_option_text?: string;
  correct_option_text?: string;
}

export interface AttemptResponse {
  id: number;
  student_id: number;
  test_id: number;
  assignment_id: number;
  started_at: string;
  submitted_at: string | null;
  status: 'IN_PROGRESS' | 'SUBMITTED';
  total_score: number;
  answers: AttemptAnswer[];
  is_synced?: boolean;
}

export interface AttemptSubmit {
  answers: {
    question_id: number;
    selected_option_id: number;
  }[];
}

export const studentApi = {
  getMyGroups: () => apiClient.get<Group[]>('/student/my-groups').then(res => res.data),
  getAssignments: () => apiClient.get<TestAssignmentResponse[]>('/student/assignments').then(res => res.data),
  getAssignmentDetail: (id: number) => apiClient.get<StudentAssignmentFull>(`/student/assignments/${id}`).then(res => res.data),
  startAssignment: (id: number) => apiClient.post<AttemptResponse>(`/student/assignments/${id}/start`).then(res => res.data),
  submitAttempt: (attemptId: number, data: AttemptSubmit) => apiClient.post<AttemptResponse>(`/student/attempts/${attemptId}/submit`, data).then(res => res.data),
  getAttempts: () => apiClient.get<AttemptResponse[]>('/student/attempts').then(res => res.data),
  getAttemptDetail: (id: number) => apiClient.get<AttemptResponse>(`/student/attempts/${id}`).then(res => res.data),
  getRemainingAttempts: (assignmentId: number) => apiClient.get<RemainingAttemptsResponse>(`/student/assignments/${assignmentId}/remaining-attempts`).then(res => res.data),
  getSyncedAssignments: () => apiClient.get<any[]>('/student/synced-assignments').then(res => res.data),
};
