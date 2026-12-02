import axios from 'axios';
import type { DesignFile } from '@features/designs/api/designTypes';

// Public API client (tidak pakai auth interceptor)
const publicApi = axios.create({
  baseURL: '/api/public/track',
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
  },
});

export interface TrackingOrder {
  number: string;
  title: string;
  status: string;
  design_status: string;
  payment_status: string;
  total_price: string;
  paid_amount: string;
  remaining_amount: number;
  due_date: string | null;
  completed_at: string | null;
  customer_notes: string | null;
  timeline: Array<{
    status: string;
    label: string;
    timestamp: string;
    completed: boolean;
  }>;
}

export interface TrackingWorkspace {
  name: string;
  logo_url: string | null;
  phone: string | null;
  email: string | null;
  address: string | null;
}

export interface TrackingResponse {
  order: TrackingOrder;
  workspace: TrackingWorkspace;
  requires_password: boolean;
}

export const trackingApi = {
  get: async (token: string, password?: string): Promise<TrackingResponse> => {
    const headers: Record<string, string> = {};
    if (password) {
      headers['X-Tracking-Password'] = password;
    }

    const response = await publicApi.get<{ success: boolean; data: TrackingResponse }>(
      `/${token}`,
      { headers }
    );
    return response.data.data;
  },

  getDesigns: async (token: string, password?: string): Promise<DesignFile[]> => {
    const headers: Record<string, string> = {};
    if (password) {
      headers['X-Tracking-Password'] = password;
    }

    const response = await publicApi.get<{ success: boolean; data: DesignFile[] }>(
      `/${token}/designs`,
      { headers }
    );
    return response.data.data;
  },

  approveDesign: async (token: string, designId: string, password?: string): Promise<void> => {
    const headers: Record<string, string> = {};
    if (password) {
      headers['X-Tracking-Password'] = password;
    }

    await publicApi.post(`/${token}/designs/${designId}/approve`, {}, { headers });
  },

  requestRevision: async (
    token: string,
    designId: string,
    message: string,
    password?: string
  ): Promise<void> => {
    const headers: Record<string, string> = {};
    if (password) {
      headers['X-Tracking-Password'] = password;
    }

    await publicApi.post(
      `/${token}/designs/${designId}/revision`,
      { message, password },
      { headers }
    );
  },
};