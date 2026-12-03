export interface Payment {
  id: string;
  number: string;
  type: 'down_payment' | 'installment' | 'final' | 'refund';
  type_label: string;
  amount: string;
  payment_method: string;
  method_label: string;
  reference_number: string | null;
  paid_at: string;
  notes: string | null;
  created_at: string;
  recorder: {
    id: string;
    name: string;
  };
}

export interface CreatePaymentRequest {
  type: 'down_payment' | 'installment' | 'final' | 'refund';
  amount: number;
  payment_method: 'cash' | 'transfer' | 'qris' | 'card' | 'ewallet' | 'other';
  reference_number?: string;
  paid_at?: string;
  notes?: string;
}