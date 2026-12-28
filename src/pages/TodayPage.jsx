import Badge from '../components/ui/Badge';
import { useData, run } from '../hooks/useData';
import { api } from '../services/api';

export default function TodayPage() {
  const [tasks, reload] = useData('/my-tasks/today');
  if (!tasks) return <p>Loading...</p>;
  const set = (t, status) => run(async () => {
    try { await api(`/my-tasks/${t._id}/status`, 'PATCH', { status }); }
    finally { await reload(); }
  }, 'Status updated.');
  return <>
    <h1>Today</h1>
    <p className="text-muted">{tasks.filter(t => t.status === 'completed').length} of {tasks.length} completed</p>
    {!tasks.length && <p className="card">No tasks for today.</p>}
    {tasks.map(t => <section key={t._id} className="card flex flex-wrap items-center justify-between gap-3">
      <div><h2 className="font-medium">{t.title}</h2>
        {t.description && <p className="whitespace-pre-line text-muted">{t.description}</p>}
        <Badge text={t.shown} /></div>
      <div className="flex gap-2">
        {t.status === 'pending' && <button className="btn" onClick={() => set(t, 'in_progress')}>Start</button>}
        {t.status === 'in_progress' && <><button className="btn-outline" onClick={() => set(t, 'pending')}>Undo</button>
          <button className="btn" onClick={() => set(t, 'completed')}>Done</button></>}
        {t.status === 'completed' && <button className="btn-outline" onClick={() => set(t, 'in_progress')}>Undo</button>}
      </div>
    </section>)}
  </>;
}
