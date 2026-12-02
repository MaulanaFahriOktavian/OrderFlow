import { api } from './axiosInstance';

export const fileApi = {
  upload: async (
    url: string,
    file: File,
    fieldName: string = 'file',
    additionalData?: Record<string, unknown>,
    onProgress?: (percent: number) => void
  ) => {
    const formData = new FormData();
    formData.append(fieldName, file);

    if (additionalData) {
      Object.entries(additionalData).forEach(([key, value]) => {
        if (value !== undefined && value !== null && value !== '') {
          formData.append(key, String(value));
        }
      });
    }

    const response = await api.post(url, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
      onUploadProgress: (progressEvent) => {
        if (onProgress && progressEvent.total) {
          const percent = Math.round((progressEvent.loaded * 100) / progressEvent.total);
          onProgress(percent);
        }
      },
    });

    return response.data;
  },

  fetchBlobUrl: async (fileId: string): Promise<string> => {
    const response = await api.get(`/files/${fileId}/download`, {
      responseType: 'blob',
    });
    return URL.createObjectURL(response.data);
  },

  download: async (fileId: string, fileName: string): Promise<void> => {
    const url = await fileApi.fetchBlobUrl(fileId);
    const link = document.createElement('a');
    link.href = url;
    link.download = fileName;
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  },
};
