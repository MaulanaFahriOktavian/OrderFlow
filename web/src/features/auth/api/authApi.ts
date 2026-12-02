import { api } from '@shared/api/axiosInstance';
import type { ApiResponse } from '@shared/types/api';
import type { AuthResponse, LoginRequest, RegisterRequest, User } from './authTypes';

export const authApi = {
  login: async (data: LoginRequest): Promise<AuthResponse> => {
    const response = await api.post<ApiResponse<AuthResponse>>('/login', data);
    return response.data.data;
  },

  register: async (data: RegisterRequest): Promise<AuthResponse> => {
    const response = await api.post<ApiResponse<AuthResponse>>('/register', data);
    return response.data.data;
  },

  logout: async (): Promise<void> => {
    await api.post('/logout');
  },

  me: async (): Promise<User> => {
    const response = await api.get<ApiResponse<User>>('/me');
    return response.data.data;
  },
};
