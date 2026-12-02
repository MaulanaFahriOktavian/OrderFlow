import { api } from '@shared/api/axiosInstance';
import { fileApi } from '@shared/api/fileApi';
import type { ApiResponse } from '@shared/types/api';
import type { DesignFile, DesignRevision } from './designTypes';

export const designApi = {
  list: async (orderId: string): Promise<DesignFile[]> => {
    const response = await api.get<ApiResponse<DesignFile[]>>(
      `/orders/${orderId}/designs`
    );
    return response.data.data;
  },

  upload: async (
    orderId: string,
    file: File,
    notes?: string,
    onProgress?: (percent: number) => void
  ): Promise<DesignFile> => {
    const response = await fileApi.upload(
      `/orders/${orderId}/designs`,
      file,
      'file',
      { notes },
      onProgress
    );
    return response.data;
  },

  submit: async (designId: string): Promise<DesignFile> => {
    const response = await api.post<ApiResponse<DesignFile>>(
      `/designs/${designId}/submit`
    );
    return response.data.data;
  },

  approve: async (designId: string): Promise<DesignFile> => {
    const response = await api.post<ApiResponse<DesignFile>>(
      `/designs/${designId}/approve`
    );
    return response.data.data;
  },

  requestRevision: async (designId: string, message: string): Promise<DesignRevision> => {
    const response = await api.post<ApiResponse<DesignRevision>>(
      `/designs/${designId}/revision`,
      { message }
    );
    return response.data.data;
  },

  revisions: async (designId: string): Promise<DesignRevision[]> => {
    const response = await api.get<ApiResponse<DesignRevision[]>>(
      `/designs/${designId}/revisions`
    );
    return response.data.data;
  },
};
