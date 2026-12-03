import { api } from '@shared/api/axiosInstance';
import type { ApiResponse } from '@shared/types/api';

export type Period =
  | 'today'
  | 'yesterday'
  | 'this_week'
  | 'last_week'
  | 'this_month'
  | 'last_month'
  | 'this_year'
  | 'custom';

export interface ReportPeriod {
  start: string;
  end: string;
  label: string;
}

export interface OrderReport {
  period: ReportPeriod;
  summary: {
    total_orders: number;
    total_revenue: number;
    overdue_orders: number;
    avg_order_value: number;
  };
  by_status: Record<string, number>;
  by_priority: Record<string, number>;
  by_product_type: Record<string, number>;
}

export interface RevenueReport {
  period: ReportPeriod;
  summary: {
    total_revenue: number;
    total_received: number;
    outstanding: number;
  };
  daily: Array<{
    date: string;
    order_count: number;
    revenue: number;
  }>;
  by_payment_method: Record<string, number>;
  top_customers: Array<{
    customer: { id: string; name: string; company: string | null };
    total: number;
    order_count: number;
  }>;
}

export interface ProductionReport {
  period: ReportPeriod;
  summary: {
    completed: number;
    cancelled: number;
    overdue: number;
    avg_completion_days: number | null;
  };
  by_operator: Array<{
    operator: { id: string; name: string };
    completed_count: number;
  }>;
}

export const reportApi = {
  orders: async (period: Period, startDate?: string, endDate?: string): Promise<OrderReport> => {
    const response = await api.get<ApiResponse<OrderReport>>('/reports/orders', {
      params: { period, start_date: startDate, end_date: endDate },
    });
    return response.data.data;
  },

  revenue: async (period: Period, startDate?: string, endDate?: string): Promise<RevenueReport> => {
    const response = await api.get<ApiResponse<RevenueReport>>('/reports/revenue', {
      params: { period, start_date: startDate, end_date: endDate },
    });
    return response.data.data;
  },

  production: async (period: Period, startDate?: string, endDate?: string): Promise<ProductionReport> => {
    const response = await api.get<ApiResponse<ProductionReport>>('/reports/production', {
      params: { period, start_date: startDate, end_date: endDate },
    });
    return response.data.data;
  },
};