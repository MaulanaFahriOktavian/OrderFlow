import { useState } from 'react';
import { Calendar } from 'lucide-react';
import { Button } from '@shared/components/ui/Button';
import type { Period } from '../api/reportApi';

interface PeriodSelectorProps {
  value: Period;
  onChange: (period: Period, startDate?: string, endDate?: string) => void;
}

const periods: Array<{ value: Period; label: string }> = [
  { value: 'today', label: 'Hari Ini' },
  { value: 'this_week', label: 'Minggu Ini' },
  { value: 'this_month', label: 'Bulan Ini' },
  { value: 'last_month', label: 'Bulan Lalu' },
  { value: 'this_year', label: 'Tahun Ini' },
  { value: 'custom', label: 'Kustom' },
];

export function PeriodSelector({ value, onChange }: PeriodSelectorProps) {
  const [customStart, setCustomStart] = useState('');
  const [customEnd, setCustomEnd] = useState('');

  const handleCustomApply = () => {
    if (customStart && customEnd) {
      onChange('custom', customStart, customEnd);
    }
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-2">
        {periods.map((p) => (
          <button
            key={p.value}
            onClick={() => onChange(p.value)}
            className={`px-3 py-1.5 rounded-md text-sm font-medium transition-colors ${
              value === p.value
                ? 'bg-primary-500 text-white'
                : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
            }`}
          >
            {p.label}
          </button>
        ))}
      </div>

      {value === 'custom' && (
        <div className="flex items-end gap-2 p-3 bg-slate-50 rounded-md">
          <div className="flex-1">
            <label className="block text-xs text-slate-600 mb-1">Dari</label>
            <input
              type="date"
              value={customStart}
              onChange={(e) => setCustomStart(e.target.value)}
              className="w-full px-3 py-1.5 border border-slate-200 rounded-md text-sm"
            />
          </div>
          <div className="flex-1">
            <label className="block text-xs text-slate-600 mb-1">Sampai</label>
            <input
              type="date"
              value={customEnd}
              onChange={(e) => setCustomEnd(e.target.value)}
              className="w-full px-3 py-1.5 border border-slate-200 rounded-md text-sm"
            />
          </div>
          <Button size="sm" onClick={handleCustomApply} disabled={!customStart || !customEnd}>
            <Calendar className="w-4 h-4" />
            Terapkan
          </Button>
        </div>
      )}
    </div>
  );
}