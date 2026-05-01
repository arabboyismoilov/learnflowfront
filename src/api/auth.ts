import apiClient from './client';
import type { User } from '../types';

export interface LoginResponse {
  access_token: string;
  token_type: string;
}

export const authService = {
  login: async (credentials: any): Promise<LoginResponse> => {
    // Backend expects form data for login usually, let's check openapi
    // Actually the doc says POST /auth/login with email and password in JSON
    const response = await apiClient.post<LoginResponse>('/auth/login', credentials);
    return response.data;
  },
  getMe: async (): Promise<User> => {
    const response = await apiClient.get<User>('/auth/me');
    return response.data;
  },
};
