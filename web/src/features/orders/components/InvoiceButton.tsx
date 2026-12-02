import { FileText } from 'lucide-react';
import { Button } from '@shared/components/ui/Button';

interface InvoiceButtonProps {
  orderId: string;
}

export function InvoiceButton({ orderId }: InvoiceButtonProps) {
  const handlePreview = () => {
    window.open(`/api/orders/${orderId}/invoice`, '_blank');
  };

  return (
    <Button variant="secondary" size="sm" onClick={handlePreview}>
      <FileText className="w-4 h-4" />
      Lihat Invoice
    </Button>
  );
}