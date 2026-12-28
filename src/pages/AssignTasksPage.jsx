import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useData, run } from '../hooks/useData';
import { api } from '../services/api';

const days = [[6, 'Sat'], [0, 'Sun'], [1, 'Mon'], [2, 'Tue'], [3, 'Wed'], [4, 'Thu'], [5, 'Fri']];
const today = () => new Date(Date.now() + 6 * 36e5).toISOString().slice(0, 10);

export default function AssignTasksPage({ embedded = false, users: usersProp }) {
  if (usersProp) return <AssignTasksContent embedded={embedded} users={usersProp} />;
  return <AssignTasksWithUsers embedded={embedded} />;
}

function AssignTasksWithUsers({ embedded }) {
  const [users] = useData('/users');
  if (!users) return <p>Loading...</p>;
  return <AssignTasksContent embedded={embedded} users={users} />;
}

function AssignTasksContent({ embedded, users }) {
  const [templates] = useData('/task-templates');
  const [list, reload] = useData('/task-assignments');
  const [employee, setEmployee] = useState('');
  const [picked, setPicked] = useState({});
  if (!templates || !list) return <p>Loading...</p>;

  const activeAssignments = list.filter(a => a.isActive);
  const toggle = id => setPicked(({ [id]: old, ...rest }) => old ? rest : { ...rest, [id]: { frequency: 'daily', startDate: today(), weekdays: [], monthDay: '1' } });
  const change = (id, patch) => setPicked(p => ({ ...p, [id]: { ...p[id], ...patch } }));
  const assign = () => run(async () => {
    await api('/task-assignments', 'POST', { employee, items: Object.entries(picked).map(([templateId, r]) => ({ templateId, ...r })) });
    setPicked({}); await reload();
  }, 'Tasks assigned.');

  return <>
    {!embedded && (
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h1 className="text-2xl font-semibold">Assign tasks</h1>
        <Link className="btn-outline" to="/admin/task-templates">Manage templates</Link>
      </div>
    )}
    <section className="card grid gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="font-medium">Assign from task templates</h2>
        {embedded && <Link className="btn-outline !h-9 !px-3" to="/admin/task-templates">Manage templates</Link>}
      </div>
      <select className="input" value={employee} onChange={e => setEmployee(e.target.value)}>
        <option value="">Choose an employee</option>
        {users.filter(u => u.role === 'Employee' && u.active).map(u => <option key={u._id} value={u._id}>{u.name}</option>)}
      </select>
      {!templates.length && (
        <p className="text-muted">
          No task templates yet. <Link className="text-primary underline" to="/admin/task-templates">Create a template first.</Link>
        </p>
      )}
      {templates.map(t => {
        const r = picked[t._id];
        return <div key={t._id} className="border-t border-line pt-2">
          <label className="flex items-start gap-2">
            <input type="checkbox" className="mt-1" checked={Boolean(r)} onChange={() => toggle(t._id)} />
            <span>
              <span className="font-medium">{t.title}</span>
              {t.description && <span className="block text-xs text-muted">{t.description}</span>}
            </span>
          </label>
          {r && <div className="mt-2 grid gap-2 sm:grid-cols-3">
            <select className="input" value={r.frequency} onChange={e => change(t._id, { frequency: e.target.value })}>
              <option value="daily">Daily</option>
              <option value="weekly">Weekly</option>
              <option value="monthly">Monthly</option>
            </select>
            <label>Start<input type="date" className="input" value={r.startDate} onChange={e => change(t._id, { startDate: e.target.value })} /></label>
            <label>End (optional)<input type="date" className="input" value={r.endDate || ''} onChange={e => change(t._id, { endDate: e.target.value })} /></label>
            {r.frequency === 'daily' && <p className="text-muted sm:col-span-3">Skips Fridays and holidays.</p>}
            {r.frequency === 'weekly' && <div className="flex flex-wrap gap-3 sm:col-span-3">{days.map(([n, d]) => <label key={n} className="flex gap-1">
              <input type="checkbox" checked={r.weekdays.includes(n)} onChange={() => change(t._id, { weekdays: r.weekdays.includes(n) ? r.weekdays.filter(x => x !== n) : [...r.weekdays, n] })} />{d}</label>)}</div>}
            {r.frequency === 'monthly' && <select className="input" value={r.monthDay} onChange={e => change(t._id, { monthDay: e.target.value })}>
              {Array.from({ length: 31 }, (_, i) => <option key={i} value={i + 1}>Day {i + 1}</option>)}<option value="last">Last day</option></select>}
            {r.frequency !== 'daily' && <label className="flex gap-2"><input type="checkbox" checked={Boolean(r.skipHolidays)} onChange={e => change(t._id, { skipHolidays: e.target.checked })} />Skip Fridays and holidays</label>}
          </div>}
        </div>;
      })}
      <button type="button" className="btn" disabled={!employee || !Object.keys(picked).length} onClick={assign}>Assign selected</button>
    </section>
    <section className="card">
      <h2 className="font-medium">Active assignments</h2>
      {!activeAssignments.length && <p className="mt-2 text-muted">No active recurring assignments.</p>}
      {activeAssignments.map(a => <div key={a._id} className="flex justify-between gap-2 border-t border-line py-2">
        <span>{a.title} · {a.assignees.map(u => u.name).join(', ')} · {a.frequency}</span>
        <button className="text-red-600" onClick={() => run(async () => { await api(`/task-assignments/${a._id}/stop`, 'PATCH'); await reload(); })}>Stop</button>
      </div>)}
    </section>
  </>;
}
