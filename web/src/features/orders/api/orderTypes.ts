export interface OrderCustomer {
  id: string;
  name: string;
  phone: string | null;
  company: string | null;
}

export interface OrderUser {
  id: string;
  name: string;
}

export interface OrderItem {
  id?: string;
  description: string;
  quantity: number;
  unit: string;
  unit_price: number | string;
  subtotal: number | string;
  notes?: string | null;
}

export interface Order {
  id: string;
  number: string;
  title: string;
  status: 'draft' | 'confirmed' | 'in_production' | 'ready' | 'completed' | 'cancelled';
  design_status: string;
  payment_status: string;
  priority: 'low' | 'normal' | 'high' | 'urgent';
  product_type: string;
  specification: Record<string, unknown>;
  notes: string | null;
  customer_notes: string | null;
  subtotal: string;
  discount: string;
  total_price: string;
  paid_amount: string;
  remaining_amount: number;
  due_date: string | null;
  is_overdue: boolean;
  completed_at: string | null;
  cancelled_at: string | null;
  cancelled_reason: string | null;
  created_at: string;
  updated_at: string;
  customer: OrderCustomer;
  creator: OrderUser;
  assignee: OrderUser | null;
  items: OrderItem[];
}

export interface OrderStatistics {
  orders: {
    total_this_month: number;
    draft: number;
    confirmed: number;
    in_production: number;
    ready: number;
    completed: number;
    overdue: number;
  };
  revenue: {
    this_month: number;
    outstanding: number;
  };
}

export interface CreateOrderRequest {
  customer_id: string;
  title: string;
  product_type: string;
  specification: Record<string, unknown>;
  notes?: string;
  customer_notes?: string;
  discount?: number;
  due_date?: string | null;
  priority?: 'low' | 'normal' | 'high' | 'urgent';
  assigned_to?: string;
  items: Array<{
    id?: string;
    description: string;
    quantity: number;
    unit?: string;
    unit_price: number;
    notes?: string;
  }>;
  confirm?: boolean;
}
