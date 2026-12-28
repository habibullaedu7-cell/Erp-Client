import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useData, run } from '../hooks/useData';
import { api } from '../services/api';

const types = [
  ['once', 'One-time'],
  ['daily', 'Daily'],
  ['custom', 'Custom'],
];

const getToday = () => new Date(Date.now() + 6 * 36e5).toISOString().slice(0, 10);

function CheckboxMultiSelect({ items, selected, setSelected, placeholder, searchPlaceholder, emptyText }) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState('');
  const ref = useRef(null);

  useEffect(() => {
    if (!open) return;
    const onOutside = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener('mousedown', onOutside);
    return () => document.removeEventListener('mousedown', onOutside);
  }, [open]);

  const toggle = (id) =>
    setSelected((cur) => (cur.includes(id) ? cur.filter((x) => x !== id) : [...cur, id]));

  const filtered = items.filter((item) =>
    `${item.label} ${item.subtitle || ''}`.toLowerCase().includes(search.trim().toLowerCase())
  );

  const selectedNames = items
    .filter((item) => selected.includes(item.id))
    .map((item) => item.label);

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        className="input flex items-center justify-between text-left"
        onClick={() => setOpen((v) => !v)}
      >
        <span className={selectedNames.length ? 'truncate' : 'text-muted'}>
          {selectedNames.length
            ? `${selectedNames.length} selected: ${selectedNames.join(', ')}`
            : placeholder}
        </span>
        <span aria-hidden="true">▼</span>
      </button>
      {open && (
        <div className="absolute z-20 mt-1 w-full rounded-lg border border-line bg-white p-2 shadow-lg">
          <input
            type="search"
            className="input mb-2"
            placeholder={searchPlaceholder}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <div className="max-h-48 overflow-y-auto">
            {filtered.map((item) => (
              <label
                key={item.id}
                className="flex cursor-pointer items-start gap-2 rounded px-2 py-2 hover:bg-soft"
              >
                <input
                  type="checkbox"
                  className="mt-0.5"
                  checked={selected.includes(item.id)}
                  onChange={() => toggle(item.id)}
                />
                <span>
                  <span className="block font-medium">{item.label}</span>
                  {item.subtitle && <span className="block text-xs text-muted">{item.subtitle}</span>}
                </span>
              </label>
            ))}
            {!filtered.length && (
              <p className="px-2 py-3 text-center text-muted">{emptyText}</p>
            )}
          </div>
          {selected.length > 0 && (
            <div className="mt-2 flex justify-end border-t border-line pt-2">
              <button
                type="button"
                className="text-xs font-medium text-primary hover:underline"
                onClick={() => setSelected([])}
              >
                Clear selection
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function CustomCalendar({ selected, setSelected, today }) {
  const [curYear, curMonth] = today.split('-').map(Number);
  const [month, setMonth] = useState(() => new Date(curYear, curMonth - 1, 1));
  const year = month.getFullYear();
  const monthIndex = month.getMonth();
  const first = new Date(year, monthIndex, 1);
  const start = first.getDay();
  const days = new Date(year, monthIndex + 1, 0).getDate();
  const isCurrentOrPastMonth = year < curYear || (year === curYear && monthIndex <= curMonth - 1);

  const toggle = (date) => {
    if (date < today) return;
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
          const on = selected.includes(date);
          return (
            <button
              type="button"
              key={date}
              disabled={isPast}
              onClick={() => toggle(date)}
              className={`h-10 rounded-lg border ${
                isPast
                  ? 'cursor-not-allowed border-line bg-page text-muted opacity-50'
                  : on
                  ? 'border-primary bg-primary text-white'
                  : 'border-line bg-white hover:bg-soft'
              }`}
            >
              {day}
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

export default function TaskFormPage() {
  const go = useNavigate();
  const today = getToday();
  const [users] = useData('/users');
  const [templates] = useData('/task-templates');
  const [assignments, reloadAssignments] = useData('/task-assignments');

  const [freq, setFreq] = useState('once');
  const [templateIds, setTemplateIds] = useState([]);
  const [startDate, setStartDate] = useState(today);
  const [selectedDates, setSelectedDates] = useState([]);
  const [employeeIds, setEmployeeIds] = useState([]);
  const [submitting, setSubmitting] = useState(false);

  const switchType = (value) => {
    setFreq(value);
    setSelectedDates([]);
    if (!startDate || startDate < today) setStartDate(today);
  };

  if (!users || !templates) return <p>Loading...</p>;
  const employees = users.filter((u) => u.role === 'Employee' && u.active);
  const activeAssignments = (assignments || []).filter((a) => a.isActive);
  const templateItems = templates.map((t) => ({ id: t._id, label: t.title, subtitle: t.description }));
  const employeeItems = employees.map((u) => ({ id: u._id, label: u.name, subtitle: u.employeeId }));

  const submit = async (e) => {
    e.preventDefault();
    if (submitting) return;
    setSubmitting(true);
    try {
      await run(async () => {
        if (!templateIds.length) throw new Error('Select at least one task template');
        if (!employeeIds.length) throw new Error('Select at least one employee');

        if (freq === 'once') {
          if (!startDate || startDate < today) throw new Error('Past dates are not allowed');
          await api('/tasks', 'POST', { templateIds, startDate, assignees: employeeIds });
          go('/tasks');
        } else if (freq === 'daily') {
          if (!startDate || startDate < today) throw new Error('Past dates are not allowed');
          await api('/task-assignments', 'POST', {
            employees: employeeIds,
            items: templateIds.map((templateId) => ({ templateId, frequency: 'daily', startDate })),
          });
          setTemplateIds([]);
          setEmployeeIds([]);
          setStartDate(today);
          await reloadAssignments();
        } else {
          if (!selectedDates.length) throw new Error('Select at least one date');
          if (selectedDates.some((d) => d < today)) throw new Error('Past dates are not allowed');
          await api('/recurring', 'POST', {
            templateIds,
            assignees: employeeIds,
            frequency: 'custom',
            selectedDates,
          });
          go('/tasks');
        }
      }, freq === 'daily' ? 'Daily tasks assigned successfully.' : 'Task assigned successfully.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <h1 className="text-2xl font-semibold">Assign task</h1>

      <section className="card">
        <p className="mb-3 font-medium">Select task type</p>
        <div className="grid gap-2 sm:grid-cols-3">
          {types.map(([value, label]) => (
            <button
              key={value}
              type="button"
              onClick={() => switchType(value)}
              className={`rounded-xl border px-3 py-4 font-medium ${
                freq === value ? 'border-primary bg-soft text-primary' : 'border-line bg-white hover:bg-page'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </section>

      <form onSubmit={submit} className="card space-y-4">
        <div>
          <div className="mb-1 flex flex-wrap items-center justify-between gap-2">
            <span className="text-sm font-medium">1. Select task template</span>
            <Link className="text-xs font-medium text-primary hover:underline" to="/admin/task-templates">
              Manage templates
            </Link>
          </div>
          {!templates.length ? (
            <p className="rounded-lg border border-line bg-page p-3 text-muted">
              No task templates yet.{' '}
              <Link className="text-primary underline" to="/admin/task-templates">
                Create a template first.
              </Link>
            </p>
          ) : (
            <CheckboxMultiSelect
              items={templateItems}
              selected={templateIds}
              setSelected={setTemplateIds}
              placeholder="Select task templates"
              searchPlaceholder="Search task templates"
              emptyText="No templates found."
            />
          )}
        </div>

        <div>
          <span className="mb-1 block text-sm font-medium">
            {freq === 'custom' ? '2. Select custom dates' : '2. Start date'}
          </span>
          {freq === 'custom' ? (
            <CustomCalendar selected={selectedDates} setSelected={setSelectedDates} today={today} />
          ) : (
            <>
              <input
                type="date"
                className="input"
                min={today}
                value={startDate}
                required
                onChange={(e) => setStartDate(e.target.value)}
              />
              {freq === 'daily' && (
                <p className="mt-1 text-xs text-muted">Repeats daily (skips Fridays and public holidays).</p>
              )}
            </>
          )}
        </div>

        <div>
          <span className="mb-1 block text-sm font-medium">3. Choose employee</span>
          <CheckboxMultiSelect
            items={employeeItems}
            selected={employeeIds}
            setSelected={setEmployeeIds}
            placeholder="Select employees"
            searchPlaceholder="Search employees"
            emptyText="No employees found."
          />
        </div>

        <button
          type="submit"
          className="btn"
          disabled={
            submitting ||
            !templateIds.length ||
            !employeeIds.length ||
            (freq === 'custom' ? !selectedDates.length : !startDate)
          }
        >
          {submitting ? 'Assigning...' : 'Assign task'}
        </button>
      </form>

      {freq === 'daily' && (
        <section className="card">
          <h2 className="font-medium">Active daily assignments</h2>
          {!activeAssignments.length && (
            <p className="mt-2 text-muted">No active recurring assignments.</p>
          )}
          {activeAssignments.map((a) => (
            <div key={a._id} className="flex justify-between gap-2 border-t border-line py-2">
              <span>
                {a.title} · {a.assignees.map((u) => u.name).join(', ')} · {a.frequency}
                {a.paused ? ' (Paused)' : ''}
              </span>
              <button
                type="button"
                className="text-red-600 hover:underline"
                onClick={() =>
                  run(async () => {
                    await api(`/task-assignments/${a._id}/stop`, 'PATCH');
                    await reloadAssignments();
                  })
                }
              >
                Stop
              </button>
            </div>
          ))}
        </section>
      )}
    </>
  );
}
