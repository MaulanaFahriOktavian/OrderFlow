import { api } from '@shared/api/axiosInstance';
import type { ApiResponse } from '@shared/types/api';

export interface WorkspaceSettings {
  id: string;
  name: string;
  slug: string;
  logo_url: string | null;
  timezone: string;
  locale: string;
  currency: string;
  phone: string | null;
  email: string | null;
  address: string | null;
  subscription_plan: string;
}

export interface Member {
  id: string;
  role: string;
  status: string;
  joined_at: string | null;
  invited_at: string | null;
  user: {
    id: string;
    name: string;
    email: string;
    phone: string | null;
    avatar_url: string | null;
    last_login_at: string | null;
  };
}

export const settingsApi = {
  getWorkspace: async (): Promise<WorkspaceSettings> => {
    const response = await api.get<ApiResponse<WorkspaceSettings>>('/settings/workspace');
    return response.data.data;
  },

  updateWorkspace: async (data: FormData): Promise<void> => {
    await api.put('/settings/workspace', data, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },

  getMembers: async (): Promise<Member[]> => {
    const response = await api.get<ApiResponse<Member[]>>('/settings/members');
    return response.data.data;
  },

  inviteMember: async (email: string, role: string): Promise<Member> => {
    const response = await api.post<ApiResponse<Member>>('/settings/members/invite', {
      email,
      role,
    });
    return response.data.data;
  },

  updateMemberRole: async (membershipId: string, role: string): Promise<void> => {
    await api.put(`/settings/members/${membershipId}/role`, { role });
  },

  removeMember: async (membershipId: string): Promise<void> => {
    await api.delete(`/settings/members/${membershipId}`);
  },
};