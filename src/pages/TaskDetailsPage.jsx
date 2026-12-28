import { useNavigate, useParams } from 'react-router-dom';
import { useState } from 'react';
import Badge from '../components/ui/Badge';
import { run, useData } from '../hooks/useData';
import { api } from '../services/api';
import Modal from '../components/ui/Modal';
export default function TaskDetailsPage({ user }) {
  const { id } = useParams(), go = useNavigate();
  const [confirmAction, setConfirmAction] = useState(null);
  const [tasks, reload] = useData('/tasks'), [log, loadLog] = useData(`/tasks/${id}/activity`);
  if (!tasks) return <p>Loading...</p>;
  const task = tasks.find(t => t._id === id);
  if (!task) return <p>Task not found.</p>;
  const refresh = () => { reload(); loadLog(); };
  const send = async (path, method, body) => { await api(`/tasks/${id}${path}`, method, body); refresh(); };
  return <>
    <h1 className="text-2xl font-semibold">{task.title}</h1>
    <div className="card space-y-3"><p>{task.description}</p>
      <div className="flex flex-wrap items-center gap-2 text-sm">
        <span className="rounded-full border border-line bg-page px-2 py-0.5 text-xs capitalize">{task.type || (task.template ? 'daily' : 'once')}</span>
        <span>Due {new Date(task.dueDate).toLocaleDateString('en-GB', { timeZone: 'Asia/Dhaka' })}</span>
      </div>
      {task.assignees.map(a => <div key={a.user._id} className="space-y-1 text-sm">
        <div className="flex flex-wrap items-center gap-2">{a.user.name} <Badge text={a.status} /> {a.overdue && <Badge text="Overdue" />}</div>
        {a.remarks && <p>Remarks: {a.remarks}</p>}
        {user.role === 'Admin' && a.status === 'Submitted for Review' && <div className="flex gap-2">
          <button className="btn" onClick={() => run(() => send('/review', 'PATCH', { user: a.user._id, approve: true }))}>Approve</button>
          <button onClick={() => { const remarks = prompt('What needs revision?'); if (remarks !== null) run(() => send('/review', 'PATCH', { user: a.user._id, approve: false, remarks })); }}>Return for revision</button></div>}
      </div>)}
      {user.role === 'Admin' && <div className="flex gap-4 text-sm">
        <button onClick={() => setConfirmAction('cancel')}>Cancel task</button>
        <button className="text-red-600" onClick={() => setConfirmAction('delete')}>Delete task</button></div>}
    </div>
    <Modal
      open={Boolean(confirmAction)}
      onClose={() => setConfirmAction(null)}
      title={confirmAction === 'delete' ? 'Delete task?' : 'Cancel task?'}
      danger={confirmAction === 'delete'}
      actions={<>
        <button type="button" className="btn-outline" onClick={() => setConfirmAction(null)}>Keep task</button>
        <button type="button" className={confirmAction === 'delete' ? 'btn bg-red-600 hover:bg-red-700' : 'btn'} onClick={() => {
          const action = confirmAction;
          setConfirmAction(null);
          if (action === 'delete') run(async () => { await api(`/tasks/${id}`, 'DELETE'); go('/tasks'); });
          else run(() => send('/cancel', 'PATCH'));
        }}>{confirmAction === 'delete' ? 'Delete task' : 'Cancel task'}</button>
      </>}
    >
      <p>{confirmAction === 'delete'
        ? 'This will permanently remove the task. This action cannot be undone.'
        : 'This task will be marked as cancelled and can no longer be completed.'}</p>
    </Modal>
    <ul className="card space-y-2 text-sm">{(log || []).map(l => <li key={l._id}><b>{l.actor?.name}</b> {l.to?.status && `${l.from.status} to ${l.to.status}. `}{l.text} <span className="text-slate-500">{new Date(l.createdAt).toLocaleString()}</span></li>)}</ul>
  </>;
}
