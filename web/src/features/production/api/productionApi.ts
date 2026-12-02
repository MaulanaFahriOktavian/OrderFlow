import { api } from '@shared/api/axiosInstance';
import type { ApiResponse, PaginationMeta } from '@shared/types/api';
import type { Order } from '@features/orders/api/orderTypes';

export interface ProductionLog {
  id: string;
  from_status: string | null;
  to_status: string;
  notes: string | null;
  duration_minutes: number | null;
  created_at: string;
  actor?: {
    id: string;
    name: string;
  } | null;
}

export const productionApi = {
  queue: async (params?: {
    status?: string;
    assigned_to_me?: boolean;
    per_page?: number;
  }): Promise<{ data: Order[]; meta: PaginationMeta }> => {
    const response = await api.get<ApiResponse<Order[]>>('/production/queue', { params });
    return {
      data: response.data.data,
      meta: response.data.meta!,
    };
  },

  start: async (orderId: string): Promise<Order> => {
    const response = await api.post<ApiResponse<Order>>(`/production/${orderId}/start`);
    return response.data.data;
  },

  complete: async (orderId: string, notes?: string, duration?: number): Promise<Order> => {
    const response = await api.post<ApiResponse<Order>>(`/production/${orderId}/complete`, {
      notes,
      duration_minutes: duration,
    });
    return response.data.data;
  },

  logs: async (orderId: string): Promise<ProductionLog[]> => {
    const response = await api.get<ApiResponse<ProductionLog[]>>(`/production/${orderId}/logs`);
    return response.data.data;
  },
};
