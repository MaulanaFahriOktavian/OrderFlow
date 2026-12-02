import { api } from '@shared/api/axiosInstance';
import type { ApiResponse, PaginationMeta } from '@shared/types/api';
import type { Order } from '@features/orders/api/orderTypes';
import type { Customer, CreateCustomerRequest } from './customerTypes';

export const customerApi = {
  list: async (params?: {
    search?: string;
    page?: number;
    per_page?: number;
  }): Promise<{ data: Customer[]; meta: PaginationMeta }> => {
    const response = await api.get<ApiResponse<Customer[]>>('/customers', { params });
    return {
      data: response.data.data,
      meta: response.data.meta!,
    };
  },

  get: async (id: string): Promise<Customer> => {
    const response = await api.get<ApiResponse<Customer>>(`/customers/${id}`);
    return response.data.data;
  },

  create: async (data: CreateCustomerRequest): Promise<Customer> => {
    const response = await api.post<ApiResponse<Customer>>('/customers', data);
    return response.data.data;
  },

  update: async (id: string, data: Partial<CreateCustomerRequest>): Promise<Customer> => {
    const response = await api.put<ApiResponse<Customer>>(`/customers/${id}`, data);
    return response.data.data;
  },

  delete: async (id: string): Promise<void> => {
    await api.delete(`/customers/${id}`);
  },

  orders: async (
    id: string,
    params?: { page?: number; per_page?: number }
  ): Promise<{ data: Order[]; meta: PaginationMeta }> => {
    const response = await api.get<ApiResponse<Order[]>>(`/customers/${id}/orders`, { params });
    return {
      data: response.data.data,
      meta: response.data.meta!,
    };
  },
};
