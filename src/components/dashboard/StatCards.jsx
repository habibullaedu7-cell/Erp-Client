import { Link } from 'react-router-dom';
import { AlertTriangle, CheckCircle2, ClipboardList, Clock, PauseCircle } from 'lucide-react';
export default function StatCards({ tasks, employee }) {
  const endOfToday = new Date().setHours(23, 59, 59, 999);
  const all = tasks.filter(t => new Date(t.dueDate) <= endOfToday).flatMap(t => t.assignees), n = s => all.filter(a => a.status === s).length;
  const pct = v => all.length ? Math.round(v / all.length * 100) : 0;
  const done = pct(n('Completed')), doing = pct(n('In Progress'));
  const cards = [['Assignments', all.length, ClipboardList], ...(employee ? [['In progress', n('In Progress'), Clock], ['On hold', n('On Hold'), PauseCircle]] : [['Awaiting approval', n('Submitted for Review'), Clock]]), ['Completed', n('Completed'), CheckCircle2], ['Overdue', all.filter(a => a.overdue).length, AlertTriangle]];
  return <div className="space-y-4">
    <div className={`grid gap-4 sm:grid-cols-2 ${employee ? 'xl:grid-cols-5' : 'xl:grid-cols-4'}`}>{cards.map(([title, value, Icon], i) =>
      <Link to="/tasks" key={title} className={`card ${i === 0 ? '!border-forest !bg-forest text-white' : ''}`}>
        <div className="flex justify-between font-medium">{title}<Icon size={20} strokeWidth={1.5} /></div><div className="mt-2 text-4xl font-semibold">{value}</div></Link>)}</div>
    {!employee && <div className="card flex flex-wrap items-center gap-6"><h2 className="w-full text-base font-medium">Task progress</h2>
      <div className="grid size-32 place-items-center rounded-full" style={{ background: `conic-gradient(#146B45 0 ${done}%, #5BB98D 0 ${done + doing}%, #E4F3EA 0)` }}>
        <div className="grid size-22 place-items-center rounded-full bg-white text-2xl font-semibold">{done}%</div></div>
      <ul className="space-y-2">{[['Completed', done, 'bg-primary'], ['In progress', doing, 'bg-mint'], ['Other', all.length ? 100 - done - doing : 0, 'bg-soft']].map(([t, v, c]) =>
        <li key={t} className="flex items-center gap-2"><i className={`size-3 rounded-full ${c}`} />{t} {v}%</li>)}</ul></div>}
  </div>;
}
