import { Check, Circle, Loader2 } from 'lucide-react';
import { clsx } from 'clsx';
import { formatDateTime } from '@shared/lib/formatters';

interface TimelineStep {
  status: string;
  label: string;
  timestamp: string;
  completed: boolean;
}

interface TrackingTimelineProps {
  steps: TimelineStep[];
  currentStatus: string;
}

export function TrackingTimeline({ steps, currentStatus }: TrackingTimelineProps) {
  return (
    <div className="space-y-0">
      {steps.map((step, index) => {
        const isCurrent = step.status === currentStatus || 
          (currentStatus === 'cancelled' && step.status === 'cancelled');
        const isLast = index === steps.length - 1;

        return (
          <div key={step.status} className="relative flex gap-4">
            {/* Line connector */}
            {!isLast && (
              <div className="absolute left-[15px] top-[32px] bottom-0 w-0.5 bg-slate-200" />
            )}

            {/* Icon */}
            <div className="relative flex-shrink-0">
              {step.completed ? (
                <div
                  className={clsx(
                    'w-8 h-8 rounded-full flex items-center justify-center',
                    isCurrent
                      ? 'bg-primary-500 ring-4 ring-primary-100'
                      : 'bg-emerald-500'
                  )}
                >
                  <Check className="w-4 h-4 text-white" />
                </div>
              ) : (
                <div className="w-8 h-8 rounded-full bg-slate-100 border-2 border-slate-200 flex items-center justify-center">
                  <Circle className="w-3 h-3 text-slate-400" />
                </div>
              )}
            </div>

            {/* Content */}
            <div className={clsx('flex-1 pb-6', isLast && 'pb-0')}>
              <div
                className={clsx(
                  'font-medium',
                  isCurrent ? 'text-primary-700' : step.completed ? 'text-slate-900' : 'text-slate-400'
                )}
              >
                {step.label}
                {isCurrent && currentStatus !== 'cancelled' && (
                  <span className="ml-2 inline-flex items-center gap-1 text-xs font-normal text-primary-600">
                    <Loader2 className="w-3 h-3 animate-spin" />
                    Sedang berlangsung
                  </span>
                )}
              </div>
              {step.timestamp && (
                <div className="text-xs text-slate-500 mt-0.5">
                  {formatDateTime(step.timestamp)}
                </div>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}