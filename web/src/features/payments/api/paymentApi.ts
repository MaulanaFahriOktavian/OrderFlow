import { api } from '@shared/api/axiosInstance';
import type { ApiResponse } from '@shared/types/api';
import type { Payment, CreatePaymentRequest } from './paymentTypes';
import type { Order } from '@features/orders/api/orderTypes';

export const paymentApi = {
  list: async (orderId: string): Promise<Payment[]> => {
    const response = await api.get<ApiResponse<Payment[]>>(
      `/orders/${orderId}/payments`
    );
    return response.data.data;
  },

  create: async (
    orderId: string,
    data: CreatePaymentRequest
  ): Promise<{ payment: Payment; order: Order }> => {
    const response = await api.post<ApiResponse<{ payment: Payment; order: Order }>>(
      `/orders/${orderId}/payments`,
      data
    );
    return response.data.data;
  },

  delete: async (paymentId: string): Promise<void> => {
    await api.delete(`/payments/${paymentId}`);
  },
};