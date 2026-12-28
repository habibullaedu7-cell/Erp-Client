import { useState } from 'react';
import TaskTable from '../components/ui/TaskTable';
import { useData } from '../hooks/useData';

const getToday = () => new Date(Date.now() + 6 * 36e5).toISOString().slice(0, 10);

export default function ReportsPage() {
  const [from, setFrom] = useState(getToday);
  const [to, setTo] = useState(getToday);
  const [tasks] = useData(`/reports?from=${from}&to=${to}`);
  const count = s => (tasks || []).filter(t => t.shown === s).length;
  return <>
    <h1>Reports</h1>
    <div className="grid gap-3 sm:grid-cols-2">
      <label>From<input type="date" className="input" value={from} max={to} onChange={e => e.target.value && setFrom(e.target.value)} /></label>
      <label>To<input type="date" className="input" value={to} min={from} onChange={e => e.target.value && setTo(e.target.value)} /></label>
    </div>
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">{[['pending', 'Pending'], ['in_progress', 'In progress'], ['completed', 'Completed'], ['missed', 'Missed']].map(([s, label]) =>
      <div key={s} className="card">{label}<div className="text-3xl font-semibold">{count(s)}</div></div>)}</div>
    {tasks ? <TaskTable tasks={tasks} showEmployee /> : <p>Loading...</p>}
  </>;
}
