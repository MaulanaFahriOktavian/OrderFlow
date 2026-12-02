import { api } from '@shared/api/axiosInstance';
import type { ApiResponse, PaginationMeta } from '@shared/types/api';
import type { Order, OrderStatistics, CreateOrderRequest } from './orderTypes';

export const orderApi = {
  list: async (params?: {
    search?: string;
    status?: string;
    customer_id?: string;
    page?: number;
    per_page?: number;
  }): Promise<{ data: Order[]; meta: PaginationMeta }> => {
    const response = await api.get<ApiResponse<Order[]>>('/orders', { params });
    return {
      data: response.data.data,
      meta: response.data.meta!,
    };
  },

  get: async (id: string): Promise<Order> => {
    const response = await api.get<ApiResponse<Order>>(`/orders/${id}`);
    return response.data.data;
  },

  create: async (data: CreateOrderRequest): Promise<Order> => {
    const response = await api.post<ApiResponse<Order>>('/orders', data);
    return response.data.data;
  },

  update: async (id: string, data: Partial<CreateOrderRequest>): Promise<Order> => {
    const response = await api.put<ApiResponse<Order>>(`/orders/${id}`, data);
    return response.data.data;
  },

  delete: async (id: string): Promise<void> => {
    await api.delete(`/orders/${id}`);
  },

  changeStatus: async (id: string, status: string, cancelled_reason?: string): Promise<Order> => {
    const response = await api.post<ApiResponse<Order>>(`/orders/${id}/status`, {
      status,
      cancelled_reason,
    });
    return response.data.data;
  },

  statistics: async (): Promise<OrderStatistics> => {
    const response = await api.get<ApiResponse<OrderStatistics>>('/orders/statistics');
    return response.data.data;
  },
};
