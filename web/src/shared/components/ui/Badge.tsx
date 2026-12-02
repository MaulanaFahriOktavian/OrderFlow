import { clsx } from 'clsx';

type BadgeVariant =
  | 'default'
  | 'primary'
  | 'success'
  | 'warning'
  | 'danger'
  | 'info';

interface BadgeProps {
  children: React.ReactNode;
  variant?: BadgeVariant;
  className?: string;
}

const variants: Record<BadgeVariant, string> = {
  default: 'bg-slate-100 text-slate-700',
  primary: 'bg-blue-100 text-blue-700',
  success: 'bg-emerald-100 text-emerald-700',
  warning: 'bg-amber-100 text-amber-700',
  danger: 'bg-red-100 text-red-700',
  info: 'bg-blue-100 text-blue-700',
};

export function Badge({ children, variant = 'default', className }: BadgeProps) {
  return (
    <span
      className={clsx(
        'inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium',
        variants[variant],
        className
      )}
    >
      {children}
    </span>
  );
}

export function getOrderStatusVariant(status: string): BadgeVariant {
  const map: Record<string, BadgeVariant> = {
    draft: 'default',
    confirmed: 'primary',
    in_production: 'warning',
    ready: 'success',
    completed: 'default',
    cancelled: 'danger',
  };
  return map[status] ?? 'default';
}

export function getOrderStatusLabel(status: string): string {
  const map: Record<string, string> = {
    draft: 'Draft',
    confirmed: 'Dikonfirmasi',
    in_production: 'Dalam Produksi',
    ready: 'Siap',
    completed: 'Selesai',
    cancelled: 'Dibatalkan',
  };
  return map[status] ?? status;
}

export function getPriorityVariant(priority: string): BadgeVariant {
  const map: Record<string, BadgeVariant> = {
    low: 'default',
    normal: 'primary',
    high: 'warning',
    urgent: 'danger',
  };
  return map[priority] ?? 'default';
}

export function getPriorityLabel(priority: string): string {
  const map: Record<string, string> = {
    low: 'Rendah',
    normal: 'Normal',
    high: 'Tinggi',
    urgent: 'Urgent',
  };
  return map[priority] ?? priority;
}
