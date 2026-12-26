import { Link, useNavigate, useParams } from 'react-router-dom';
import { useState } from 'react';
import Form from '../components/ui/Form';
import Badge from '../components/ui/Badge';
import ProgressBar from '../components/ui/ProgressBar';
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
  const mine = task.assignees.find(a => a.user._id === user._id);
  const refresh = () => { reload(); loadLog(); };
  const send = async (path, method, body) => { await api(`/tasks/${id}${path}`, method, body); refresh(); };
  return <>
    <h1 className="text-2xl font-semibold">{task.title}</h1>
    <div className="card space-y-3"><p>{task.description}</p><p className="text-sm">{task.priority} priority, due {new Date(task.dueDate).toLocaleDateString()}</p>
      {task.assignees.map(a => <div key={a.user._id} className="space-y-1 text-sm">
        <div className="flex flex-wrap items-center gap-2">{a.user.name} <Badge text={a.status} /> {a.overdue && <Badge text="Overdue" />} {a.progress}%</div>
        <ProgressBar value={a.progress} />
        {user.role === 'Admin' && a.status === 'Submitted for Review' && <div className="flex gap-2">
          <button className="btn" onClick={() => run(() => send('/review', 'PATCH', { user: a.user._id, approve: true }))}>Approve</button>
          <button onClick={() => { const remarks = prompt('What needs revision?'); if (remarks !== null) run(() => send('/review', 'PATCH', { user: a.user._id, approve: false, remarks })); }}>Return for revision</button></div>}
      </div>)}
      {user.role === 'Admin' && <div className="flex gap-4 text-sm"><Link to={`/admin/tasks/${id}/edit`}>Edit task</Link>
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
    {mine && !['Completed','Cancelled','Submitted for Review'].includes(mine.status) &&
      <Form label="Save update" submit={v => send('/progress', 'PATCH', { ...v, progress: Number(v.progress) })}
        fields={[{ name: 'progress', text: 'Progress %', type: 'number', min: 0, max: 100, defaultValue: mine.progress },
          { name: 'status', text: 'Status', options: ['In Progress','On Hold','Submitted for Review'].map(s => [s, s]) }, { name: 'remarks', text: 'Remarks' }]} />}
    <Form label="Add comment" fields={[{ name: 'text', text: 'Comment', required: true }]} submit={v => send('/comments', 'POST', v)} />
    <ul className="card space-y-2 text-sm">{(log || []).map(l => <li key={l._id}><b>{l.actor?.name}</b> {l.to?.status && `${l.from.progress}% to ${l.to.progress}%, ${l.to.status}. `}{l.text} <span className="text-slate-500">{new Date(l.createdAt).toLocaleString()}</span></li>)}</ul>
  </>;
}
