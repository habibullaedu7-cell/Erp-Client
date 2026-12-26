import { useState } from 'react';
import { Link } from 'react-router-dom';
import Badge from '../ui/Badge';
import ProgressBar from '../ui/ProgressBar';
const columns = ['Pending', 'In Progress', 'On Hold', 'Submitted for Review', 'Revision Required', 'Completed', 'Cancelled'];
export default function TaskList({ tasks }) {
  const [q, setQ] = useState(''), [status, setStatus] = useState(''), [board, setBoard] = useState(false);
  const rows = tasks.flatMap(t => t.assignees.map(a => ({ t, a }))).filter(({ t, a }) =>
    (!status || a.status === status) && `${t.title} ${t.priority} ${a.user.name}`.toLowerCase().includes(q.toLowerCase()));
  const card = ({ t, a }) => <Link key={t._id + a.user._id} to={`/tasks/${t._id}`} className="card block space-y-2 hover:border-primary">
    <div className="font-medium">{t.title}</div><div className="text-xs text-muted">{a.user.name}, {t.priority}, due {new Date(t.dueDate).toLocaleDateString()}</div>
    <div className="flex gap-2"><Badge text={a.status} />{a.overdue && <Badge text="Overdue" />}</div><ProgressBar value={a.progress} /></Link>;
  return <section className="space-y-3">
    <div className="flex flex-wrap gap-2">
      <input className="input !w-64" placeholder="Search tasks" value={q} onChange={e => setQ(e.target.value)} />
      <select className="input !w-52" value={status} onChange={e => setStatus(e.target.value)}><option value="">All statuses</option>{columns.map(c => <option key={c}>{c}</option>)}</select>
      <button className="btn-outline" onClick={() => setBoard(!board)}>{board ? 'List view' : 'Board view'}</button></div>
    {!rows.length ? <p className="card text-muted">No tasks match.</p> : board
      ? <div className="flex gap-4 overflow-x-auto pb-2">{columns.filter(c => rows.some(r => r.a.status === c)).map(c => <div key={c} className="w-72 shrink-0 space-y-3"><h3 className="text-base font-medium">{c}</h3>{rows.filter(r => r.a.status === c).map(card)}</div>)}</div>
      : <div className="space-y-3">{rows.map(card)}</div>}
  </section>;
}
