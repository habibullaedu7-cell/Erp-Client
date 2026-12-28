import { useState } from 'react';

export default function CustomCalendar({ selected, setSelected, today, holidays = [] }) {
  const [curYear, curMonth] = today.split('-').map(Number);
  const [month, setMonth] = useState(() => new Date(curYear, curMonth - 1, 1));
  const year = month.getFullYear();
  const monthIndex = month.getMonth();
  const first = new Date(year, monthIndex, 1);
  const start = first.getDay();
  const days = new Date(year, monthIndex + 1, 0).getDate();
  const isCurrentOrPastMonth = year < curYear || (year === curYear && monthIndex <= curMonth - 1);
  const holidayMap = new Map(holidays.map((h) => [h.date, h.name]));

  const toggle = (date) => {
    if (date < today || holidayMap.has(date)) return;
    setSelected((v) => (v.includes(date) ? v.filter((x) => x !== date) : [...v, date].sort()));
  };

  return (
    <div className="rounded-xl border border-line bg-white p-3">
      <div className="mb-3 flex items-center justify-between gap-2">
        <button
          type="button"
          className="btn-outline !h-9 !px-3 disabled:cursor-not-allowed disabled:opacity-40"
          disabled={isCurrentOrPastMonth}
          onClick={() => setMonth(new Date(year, monthIndex - 1, 1))}
        >
          Previous
        </button>
        <strong>{month.toLocaleDateString('en-GB', { month: 'long', year: 'numeric' })}</strong>
        <button
          type="button"
          className="btn-outline !h-9 !px-3"
          onClick={() => setMonth(new Date(year, monthIndex + 1, 1))}
        >
          Next
        </button>
      </div>
      <div className="grid grid-cols-7 gap-1 text-center text-xs">
        {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d) => (
          <b key={d} className="p-2">{d}</b>
        ))}
        {Array.from({ length: start }, (_, i) => <span key={`e${i}`} />)}
        {Array.from({ length: days }, (_, i) => {
          const day = i + 1;
          const date = `${year}-${String(monthIndex + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
          const isPast = date < today;
          const holidayName = holidayMap.get(date);
          const disabled = isPast || Boolean(holidayName);
          const on = selected.includes(date);
          return (
            <button
              type="button"
              key={date}
              disabled={disabled}
              title={holidayName ? `Holiday: ${holidayName}` : undefined}
              onClick={() => toggle(date)}
              className={`h-10 rounded-lg border ${
                holidayName
                  ? 'cursor-not-allowed border-amber-200 bg-amber-50 text-amber-700'
                  : isPast
                  ? 'cursor-not-allowed border-line bg-page text-muted opacity-50'
                  : on
                  ? 'border-primary bg-primary text-white'
                  : 'border-line bg-white hover:bg-soft'
              }`}
            >
              <span>{day}</span>
              {holidayName && <span className="block truncate px-1 text-[9px] leading-none">Holiday</span>}
            </button>
          );
        })}
      </div>
      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-muted">
        <span>{selected.length} date{selected.length === 1 ? '' : 's'} selected</span>
        {selected.length > 0 && (
          <button
            type="button"
            className="font-medium text-primary hover:underline"
            onClick={() => setSelected([])}
          >
            Clear dates
          </button>
        )}
      </div>
    </div>
  );
}
