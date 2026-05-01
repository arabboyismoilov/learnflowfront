import apiClient from './client';
import type { User, Group, UserRole, Subject } from '../types';

export const adminService = {
  // User Management
  getUsers: async (role?: UserRole): Promise<User[]> => {
    const response = await apiClient.get<User[]>('/admin/users', {
      params: { role },
    });
    return response.data;
  },
  createUser: async (user: Omit<User, 'id' | 'is_active'> & { password?: string }): Promise<User> => {
    const response = await apiClient.post<User>('/admin/users', user);
    return response.data;
  },
  updateUser: async (userId: number, user: Partial<User>): Promise<User> => {
    const response = await apiClient.put<User>(`/admin/users/${userId}`, user);
    return response.data;
  },
  deleteUser: async (userId: number): Promise<void> => {
    await apiClient.delete(`/admin/users/${userId}`);
  },

  // Group Management
  getGroups: async (): Promise<Group[]> => {
    const response = await apiClient.get<Group[]>('/admin/groups');
    return response.data;
  },
  createGroup: async (group: Omit<Group, 'id' | 'student_count'>): Promise<Group> => {
    const response = await apiClient.post<Group>('/admin/groups', group);
    return response.data;
  },
  updateGroup: async (groupId: number, group: Partial<Group>): Promise<Group> => {
    const response = await apiClient.put<Group>(`/admin/groups/${groupId}`, group);
    return response.data;
  },
  deleteGroup: async (groupId: number): Promise<void> => {
    await apiClient.delete(`/admin/groups/${groupId}`);
  },
  
  // Group Students
  getGroupStudents: async (groupId: number): Promise<User[]> => {
    const response = await apiClient.get<User[]>(`/admin/groups/${groupId}/students`);
    return response.data;
  },
  addStudentToGroup: async (groupId: number, studentId: number): Promise<void> => {
    await apiClient.post(`/admin/groups/${groupId}/students/${studentId}`);
  },
  removeStudentFromGroup: async (groupId: number, studentId: number): Promise<void> => {
    await apiClient.delete(`/admin/groups/${groupId}/students/${studentId}`);
  },
  // Group Teachers
  getGroupTeachers: async (groupId: number): Promise<User[]> => {
    const response = await apiClient.get<User[]>(`/admin/groups/${groupId}/teachers`);
    return response.data;
  },
  assignTeacherToGroup: async (groupId: number, teacherId: number): Promise<void> => {
    await apiClient.post(`/admin/groups/${groupId}/teachers/${teacherId}`);
  },
  removeTeacherFromGroup: async (groupId: number, teacherId: number): Promise<void> => {
    await apiClient.delete(`/admin/groups/${groupId}/teachers/${teacherId}`);
  },
  // Subject Management
  getSubjects: async (): Promise<Subject[]> => {
    const response = await apiClient.get<Subject[]>('/admin/subjects');
    return response.data;
  },
  createSubject: async (subject: Omit<Subject, 'id'>): Promise<Subject> => {
    const response = await apiClient.post<Subject>('/admin/subjects', subject);
    return response.data;
  },
  updateSubject: async (subjectId: number, subject: Partial<Subject>): Promise<Subject> => {
    const response = await apiClient.put<Subject>(`/admin/subjects/${subjectId}`, subject);
    return response.data;
  },
  deleteSubject: async (subjectId: number): Promise<void> => {
    await apiClient.delete(`/admin/subjects/${subjectId}`);
  },

  // Moodle Course Management
  getMoodleCourses: async (): Promise<any[]> => {
    const response = await apiClient.get('/admin/moodle/courses');
    return response.data;
  },

  // Moodle User Discovery
  getMoodleUsers: async (role?: string): Promise<any[]> => {
    const response = await apiClient.get('/admin/moodle/users', {
      params: { role },
    });
    return response.data;
  },

  // System Management
  clearDatabase: async (): Promise<void> => {
    await apiClient.post('/admin/system/clear-database');
  },
};
