import { useState } from 'react';
import { Link } from 'react-router-dom';
import Badge from '../ui/Badge';
import { run } from '../../hooks/useData';
import { api } from '../../services/api';

const choices = ['In Progress', 'On Hold', 'Completed'];
const locked = ['Completed', 'Cancelled', 'Submitted for Review', 'Skipped'];
const date = d => d ? new Date(d).toLocaleDateString('en-GB', { timeZone: 'Asia/Dhaka' }) : '-';

function Row({ task, mine, reload }) {
  const [status, setStatus] = useState(choices.includes(mine.status) ? mine.status : '');
  const [remarks, setRemarks] = useState(mine.remarks || '');
  const [saving, setSaving] = useState(false);
  const isLocked = locked.includes(mine.status);
  const onHold = status === 'On Hold';
  const changed = status !== mine.status || (onHold && remarks.trim() !== (mine.remarks || ''));
  const canSave = status && changed && !(onHold && !remarks.trim()) && !saving;

  const save = async () => {
    setSaving(true);
    await run(async () => {
      await api(`/tasks/${task._id}/status`, 'PATCH', { status, remarks: onHold ? remarks.trim() : '' });
      await reload();
    });
    setSaving(false);
  };

  return <tr className="border-t border-line align-top">
    <td className="p-3"><Link to={`/tasks/${task._id}`} className="font-medium text-primary hover:underline">{task.title}</Link>
      {task.description && <p className="mt-1 text-xs text-muted">{task.description}</p>}</td>
    <td className="p-3"><span className="rounded-full border border-line bg-page px-2 py-0.5 text-xs capitalize">{task.type || (task.template ? 'daily' : 'once')}</span></td>
    <td className="p-3 whitespace-nowrap">{date(task.startDate)}</td>
    <td className="p-3 whitespace-nowrap">{date(task.dueDate)}{mine.overdue && <div className="mt-1"><Badge text="Overdue" /></div>}</td>
    <td className="p-3">{isLocked ? <Badge text={mine.status} /> : <>
      <select className="input !w-40" aria-label={`Status of ${task.title}`} value={status} onChange={e => setStatus(e.target.value)}>
        <option value="" disabled>{mine.status}</option>
        {choices.map(c => <option key={c}>{c}</option>)}
      </select></>}</td>
    <td className="p-3">{!isLocked && onHold
      ? <input className="input !w-56" aria-label={`Remarks for ${task.title}`} placeholder="Why is it on hold?" maxLength={500} value={remarks} onChange={e => setRemarks(e.target.value)} />
      : <span className="text-muted">{mine.remarks || '-'}</span>}</td>
    <td className="p-3">{!isLocked && <button type="button" className="btn disabled:opacity-40" disabled={!canSave} onClick={save}>{saving ? 'Saving...' : 'Save'}</button>}</td>
  </tr>;
}

export default function EmployeeTaskTable({ tasks, reload }) {
  const [q, setQ] = useState(''), [filter, setFilter] = useState('Active');
  const [selectedDate, setSelectedDate] = useState(() => new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Dhaka', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date()).replace(/\//g, '-'));
  const taskDate = date => new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Dhaka', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date(date)).replace(/\//g, '-');
  const shiftDate = amount => {
    const date = new Date(`${selectedDate}T12:00:00`);
    date.setDate(date.getDate() + amount);
    setSelectedDate(date.toISOString().slice(0, 10));
  };
  const today = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Dhaka', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date()).replace(/\//g, '-');
  const rows = tasks.filter(t => {
    const status = t.assignees[0]?.status;
    const matches = filter === 'All'
      ? true
      : filter === 'Active'
        ? ['Pending', 'In Progress'].includes(status)
        : status === filter;
    return t.assignees[0] && matches && taskDate(t.dueDate) === selectedDate && `${t.title}`.toLowerCase().includes(q.toLowerCase());
  });
  return <section className="space-y-3">
    <div className="flex flex-wrap gap-2">
      <input className="input !w-64" placeholder="Search tasks" value={q} onChange={e => setQ(e.target.value)} />
      <select className="input !w-52" value={filter} onChange={e => setFilter(e.target.value)}>
        <option value="Active">Pending / In Progress</option>
        <option value="All">All</option>
        {['Pending','In Progress','Completed'].map(c => <option key={c}>{c}</option>)}
      </select>
      <button type="button" className="btn-outline" onClick={() => shiftDate(-1)}>Previous</button>
      <input type="date" className="input !w-44" value={selectedDate} onChange={e => setSelectedDate(e.target.value)} />
      <button type="button" className="btn-outline" onClick={() => setSelectedDate(today())}>Today</button>
      <button type="button" className="btn-outline" onClick={() => shiftDate(1)}>Next</button>
    </div>
    <div className="card overflow-x-auto !p-0">
      <table className="w-full min-w-[900px] text-left text-sm">
        <thead className="bg-soft"><tr>{['Task', 'Type', 'Start date', 'Due date', 'Status', 'Remarks', 'Action'].map(h => <th key={h} className="p-3 font-medium">{h}</th>)}</tr></thead>
        <tbody>{rows.map(t => <Row key={t._id} task={t} mine={t.assignees[0]} reload={reload} />)}
          {!rows.length && <tr><td colSpan={7} className="p-4 text-muted">No tasks match.</td></tr>}</tbody>
      </table>
    </div>
  </section>;
}
