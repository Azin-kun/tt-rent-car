import { addDays, isSameDay, isToday } from 'date-fns';
import { useTranslation } from 'react-i18next';
import { useFormat } from '@/lib/format';
import { cn } from '@/lib/cn';
import { dayKeyOf } from './useCalendarEvents';

export interface DateStripProps {
  /** Senin dari minggu yang sedang tampil. */
  weekStart: Date;
  selected: Date;
  onSelect: (date: Date) => void;
  countByDay: Map<string, { pickup: number; return: number }>;
}

export function DateStrip({ weekStart, selected, onSelect, countByDay }: DateStripProps) {
  const { t } = useTranslation('calendar');
  const f = useFormat();
  const days = Array.from({ length: 7 }, (_, offset) => addDays(weekStart, offset));

  return (
    <div role="group" aria-label={t('tab.all')} className="flex gap-1.5">
      {days.map((day) => {
        const key = dayKeyOf(day);
        const counts = countByDay.get(key);
        const active = isSameDay(day, selected);

        return (
          <button
            key={key}
            type="button"
            aria-pressed={active}
            aria-current={isToday(day) ? 'date' : undefined}
            onClick={() => onSelect(day)}
            className={cn(
              'flex flex-1 flex-col items-center gap-0.5 rounded-md py-2 transition-colors',
              active
                ? 'bg-maroon-700 text-white'
                : isToday(day)
                  ? 'border border-gold-300 bg-gold-50 text-ink'
                  : 'border border-border bg-surface text-ink-soft hover:bg-gold-50',
            )}
          >
            <span
              className={cn('text-caption uppercase', active ? 'text-gold-300' : 'text-muted')}
            >
              {f.date(day.toISOString(), 'weekday').split(',')[0]}
            </span>
            <span className="num text-body font-semibold">{day.getDate()}</span>

            {/* Titik penanda: emas untuk serah unit, maroon untuk pengembalian. */}
            <span className="flex h-1.5 items-center gap-0.5">
              {counts?.pickup ? (
                <span
                  aria-hidden="true"
                  className={cn('size-1.5 rounded-full', active ? 'bg-white' : 'bg-gold-500')}
                />
              ) : null}
              {counts?.return ? (
                <span
                  aria-hidden="true"
                  className={cn('size-1.5 rounded-full', active ? 'bg-gold-300' : 'bg-maroon-700')}
                />
              ) : null}
            </span>
          </button>
        );
      })}
    </div>
  );
}
