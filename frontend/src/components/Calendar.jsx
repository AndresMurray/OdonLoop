import { DayPicker } from 'react-day-picker';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { cn } from '../lib/utils';
import 'react-day-picker/style.css';

export function Calendar({ selected, onSelect, disabled, className, ...props }) {
  return (
    <DayPicker
      mode="single"
      selected={selected}
      onSelect={onSelect}
      disabled={disabled}
      showOutsideDays
      className={cn('p-3', className)}
      classNames={{
        months: 'flex flex-col sm:flex-row space-y-4 sm:space-x-4 sm:space-y-0',
        month: 'space-y-4',
        caption: 'flex justify-center pt-1 relative items-center',
        caption_label: 'text-sm font-medium',
        nav: 'space-x-1 flex items-center',
        nav_button: cn(
          'inline-flex items-center justify-center rounded-md text-sm font-medium',
          'h-7 w-7 bg-transparent p-0 opacity-50 hover:opacity-100'
        ),
        nav_button_previous: 'absolute left-1',
        nav_button_next: 'absolute right-1',
        table: 'w-full border-collapse space-y-1',
        head_row: 'flex',
        head_cell: 'text-ink-3 rounded-md w-9 font-normal text-[0.8rem]',
        row: 'flex w-full mt-2',
        cell: cn(
          'relative p-0 text-center text-sm focus-within:relative focus-within:z-20',
          '[&:has([aria-selected])]:bg-slate-100'
        ),
        day: cn(
          'inline-flex items-center justify-center rounded-md text-sm font-normal',
          'h-9 w-9 p-0 hover:bg-hover hover:text-ink'
        ),
        day_selected: 'bg-surface text-ink hover:bg-surface hover:text-ink focus:bg-surface focus:text-ink',
        day_today: 'bg-subtle text-ink',
        day_outside: 'text-ink-3 opacity-50',
        day_disabled: 'text-ink-3 opacity-50 cursor-not-allowed',
        day_range_middle: 'aria-selected:bg-subtle aria-selected:text-ink',
        day_hidden: 'invisible',
      }}
      components={{
        IconLeft: () => <ChevronLeft className="h-4 w-4" />,
        IconRight: () => <ChevronRight className="h-4 w-4" />,
      }}
      {...props}
    />
  );
}
