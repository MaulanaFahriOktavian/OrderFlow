import { api } from '@shared/api/axiosInstance';
import type { ApiResponse } from '@shared/types/api';

export interface TrackingInfo {
  token: string;
  tracking_url: string;
  expires_at: string;
  has_password: boolean;
  access_count: number;
  last_accessed_at: string | null;
}

export const trackingLinkApi = {
  generate: async (orderId: string, password?: string): Promise<TrackingInfo> => {
    const response = await api.post<ApiResponse<TrackingInfo>>(
      `/orders/${orderId}/tracking`,
      { password }
    );
    return response.data.data;
  },

  revoke: async (orderId: string): Promise<void> => {
    await api.delete(`/orders/${orderId}/tracking`);
  },
};