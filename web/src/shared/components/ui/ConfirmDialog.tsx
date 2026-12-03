import { AlertTriangle } from 'lucide-react';
import { Modal } from './Modal';
import { Button } from './Button';

interface ConfirmDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  message: string;
  confirmLabel?: string;
  variant?: 'danger' | 'warning' | 'primary';
  isPending?: boolean;
}

export function ConfirmDialog({
  isOpen,
  onClose,
  onConfirm,
  title,
  message,
  confirmLabel = 'Konfirmasi',
  variant = 'danger',
  isPending = false,
}: ConfirmDialogProps) {
  const iconColor = {
    danger: 'text-red-600 bg-red-50',
    warning: 'text-amber-600 bg-amber-50',
    primary: 'text-primary-600 bg-primary-50',
  }[variant];

  // Mapping variant untuk Button (Button tidak punya 'warning')
  const buttonVariant = variant === 'warning' ? 'secondary' : variant;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={title}
      size="sm"
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={isPending}>
            Batal
          </Button>
          <Button variant={buttonVariant} onClick={onConfirm} disabled={isPending}>
            {isPending ? 'Memproses...' : confirmLabel}
          </Button>
        </>
      }
    >
      <div className="flex gap-3">
        <div className={`flex-shrink-0 w-10 h-10 rounded-full flex items-center justify-center ${iconColor}`}>
          <AlertTriangle className="w-5 h-5" />
        </div>
        <p className="text-sm text-slate-600 flex-1">{message}</p>
      </div>
    </Modal>
  );
}