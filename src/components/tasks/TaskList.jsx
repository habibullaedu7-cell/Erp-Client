import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Pencil, XCircle, Trash2 } from 'lucide-react';
import Badge from '../ui/Badge';
import Modal from '../ui/Modal';
import Form from '../ui/Form';
import { api } from '../../services/api';
import { run, useData } from '../../hooks/useData';
const statuses = ['Pending', 'In Progress', 'On Hold', 'Submitted for Review', 'Revision Required', 'Completed', 'Cancelled'];
export default function TaskList({ tasks, reload }) {
  const [q, setQ] = useState(''), [status, setStatus] = useState('Active');
  const [editTask, setEditTask] = useState(null), [confirmAction, setConfirmAction] = useState(null);
  const [users] = useData('/users');
  const rows = tasks.flatMap(t => t.assignees.map(a => ({ t, a }))).filter(({ t, a }) =>
    (status === 'All' || status === 'Completed' ? (!status || status === 'All' || a.status === status) : status === 'Active' ? ['Pending', 'In Progress'].includes(a.status) : a.status === status)
    && `${t.title} ${a.user.name}`.toLowerCase().includes(q.toLowerCase()));
  const act = async (action) => {
    const id = confirmAction.id;
    await run(async () => {
      if (action === 'delete') await api(`/tasks/${id}`, 'DELETE');
      else await api(`/tasks/${id}/cancel`, 'PATCH');
      setConfirmAction(null);
      if (reload) await reload();
    });
  };
  return <section className="space-y-3">
    <div className="flex flex-wrap gap-2">
      <input className="input !w-64" placeholder="Search tasks" value={q} onChange={e => setQ(e.target.value)} />
      <select className="input !w-52" value={status} onChange={e => setStatus(e.target.value)}>
        <option value="Active">Pending / In Progress</option><option value="All">All</option>{statuses.map(s => <option key={s}>{s}</option>)}
      </select></div>
    <div className="card overflow-x-auto"><table className="w-full min-w-[700px] text-left">
      <thead><tr>{['Task', 'Employee', 'Due', 'Status', 'Remarks', 'Actions'].map(h => <th key={h} className="p-2">{h}</th>)}</tr></thead>
      <tbody>{rows.map(({ t, a }) => <tr key={t._id + a.user._id} className="border-t border-line">
        <td className="p-2"><Link className="font-medium text-primary" to={`/tasks/${t._id}`}>{t.title}</Link></td><td className="p-2">{a.user.name}</td>
        <td className="p-2">{new Date(t.dueDate).toLocaleString('en-GB', { timeZone: 'Asia/Dhaka', dateStyle: 'short', timeStyle: 'short' })}</td>
        <td className="p-2"><Badge text={a.status} /> {a.overdue && <Badge text="Overdue" />}</td><td className="p-2">{a.remarks || '-'}</td>
        <td className="p-2"><div className="flex justify-end gap-2">
          <button aria-label={`Edit ${t.title}`} title="Edit" onClick={() => setEditTask(t)}><Pencil size={17}/></button>
          <button aria-label={`Cancel ${t.title}`} title="Cancel" onClick={() => setConfirmAction({ id: t._id, type: 'cancel' })}><XCircle size={17}/></button>
          <button aria-label={`Delete ${t.title}`} title="Delete" className="text-red-600" onClick={() => setConfirmAction({ id: t._id, type: 'delete' })}><Trash2 size={17}/></button>
        </div></td></tr>)}
        {!rows.length && <tr><td colSpan={6} className="p-2 text-muted">No tasks match.</td></tr>}</tbody></table></div>
    <Modal open={Boolean(editTask)} onClose={() => setEditTask(null)} title="Edit task">
      {editTask && users && <Form label="Save changes" fields={[
        { name: 'title', text: 'Title', required: true, defaultValue: editTask.title },
        { name: 'description', text: 'Description', defaultValue: editTask.description },
        { name: 'assignees', text: 'Employees', checkboxDropdown: true, multiple: true, required: true, defaultValue: editTask.assignees.map(a => a.user._id), options: users.filter(u => u.role === 'Employee' && u.active).map(u => [u._id,u.name]) },
        { name: 'dueDate', text: 'Due date', type: 'date', required: true, defaultValue: editTask.dueDate?.slice(0,10) }
      ]} submit={async v => { await run(async () => { await api(`/tasks/${editTask._id}`, 'PUT', v); setEditTask(null); if (reload) await reload(); }); }} />}
    </Modal>
    <Modal open={Boolean(confirmAction)} onClose={() => setConfirmAction(null)} title={confirmAction?.type === 'delete' ? 'Delete task?' : 'Cancel task?'} danger={confirmAction?.type === 'delete'}
      actions={<><button className="btn-outline" onClick={() => setConfirmAction(null)}>Keep</button><button className="btn" onClick={() => act(confirmAction.type)}>{confirmAction?.type === 'delete' ? 'Delete' : 'Cancel'}</button></>}>
      <p>{confirmAction?.type === 'delete' ? 'This task and its recurring schedule will be removed permanently.' : 'This task will be cancelled.'}</p>
    </Modal>
  </section>;
}
