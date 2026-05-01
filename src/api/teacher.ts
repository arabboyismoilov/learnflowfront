import apiClient from './client';
import type { Subject, Test, Question, Assignment, User } from '../types';

export const teacherService = {
  // Subjects
  getSubjects: async (): Promise<Subject[]> => {
    const response = await apiClient.get<Subject[]>('/teacher/subjects');
    return response.data;
  },

  // Moodle Assignments for a subject
  getMoodleAssignments: async (subjectId: number): Promise<any[]> => {
    const response = await apiClient.get(`/teacher/subjects/${subjectId}/moodle-assignments`);
    return response.data;
  },

  // Groups
  getGroups: async (): Promise<any[]> => {
    const response = await apiClient.get('/teacher/groups');
    return response.data;
  },

  // Tests
  getTests: async (subjectId?: number): Promise<Test[]> => {
    const response = await apiClient.get<Test[]>('/teacher/tests', {
      params: { subject_id: subjectId },
    });
    return response.data;
  },
  createTest: async (test: Omit<Test, 'id' | 'questions_count'>): Promise<Test> => {
    const response = await apiClient.post<Test>('/teacher/tests', test);
    return response.data;
  },
  updateTest: async (id: number, test: Partial<Test>): Promise<Test> => {
    const response = await apiClient.put<Test>(`/teacher/tests/${id}`, test);
    return response.data;
  },
  deleteTest: async (id: number): Promise<void> => {
    await apiClient.delete(`/teacher/tests/${id}`);
  },

  // Questions
  getTestQuestions: async (testId: number): Promise<Question[]> => {
    const response = await apiClient.get<Question[]>(`/teacher/tests/${testId}/questions`);
    return response.data;
  },
  addQuestion: async (testId: number, question: Omit<Question, 'id' | 'test_id'>): Promise<Question> => {
    const response = await apiClient.post<Question>(`/teacher/tests/${testId}/questions`, question);
    return response.data;
  },
  updateQuestion: async (id: number, question: Partial<Question>): Promise<Question> => {
    const response = await apiClient.put<Question>(`/teacher/questions/${id}`, question);
    return response.data;
  },
  deleteQuestion: async (id: number): Promise<void> => {
    await apiClient.delete(`/teacher/questions/${id}`);
  },
  bulkAddQuestions: async (testId: number, data: { questions: any[] }): Promise<{ count: number }> => {
    const response = await apiClient.post(`/teacher/tests/${testId}/questions/bulk`, data);
    return response.data;
  },

  // Assignments
  getAssignments: async (): Promise<Assignment[]> => {
    const response = await apiClient.get<Assignment[]>('/teacher/assignments');
    return response.data;
  },
  getGroupAssignments: async (groupId: number): Promise<Assignment[]> => {
    const response = await apiClient.get<Assignment[]>(`/teacher/groups/${groupId}/tests`);
    return response.data;
  },
  createAssignment: async (assignment: Omit<Assignment, 'id' | 'test_title' | 'group_name'>): Promise<Assignment> => {
    const response = await apiClient.post<Assignment>('/teacher/assignments', assignment);
    return response.data;
  },
  deleteAssignment: async (id: number): Promise<void> => {
    await apiClient.delete(`/teacher/assignments/${id}`);
  },
  
  // Results & Sync
  getAssignmentResults: async (assignmentId: number, filterMode: 'all' | 'best' | 'first' | 'last' = 'all'): Promise<any[]> => {
    const response = await apiClient.get(`/teacher/assignments/${assignmentId}/results`, {
      params: { filter_mode: filterMode }
    });
    return response.data;
  },
  syncAssignmentToMoodle: async (assignmentId: number, filterMode: 'best' | 'first' | 'last' = 'best'): Promise<any> => {
    const response = await apiClient.post(`/teacher/assignments/${assignmentId}/sync-moodle-all`, null, {
      params: { filter_mode: filterMode }
    });
    return response.data;
  },
  getAssignmentSyncStatus: async (assignmentId: number): Promise<any> => {
    const response = await apiClient.get(`/teacher/assignments/${assignmentId}/sync-status`);
    return response.data;
  },
  getExportResultsBlob: async (assignmentId: number, filterMode: 'all' | 'best' | 'first' | 'last' = 'all'): Promise<Blob> => {
    const response = await apiClient.get(`/teacher/assignments/${assignmentId}/results/export`, {
      params: { filter_mode: filterMode },
      responseType: 'blob'
    });
    return response.data;
  },
  getSyncedAssignments: async (): Promise<any[]> => {
    const response = await apiClient.get('/teacher/synced-assignments');
    return response.data;
  },
};
