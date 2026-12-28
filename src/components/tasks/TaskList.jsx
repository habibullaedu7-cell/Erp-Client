import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Pencil, XCircle, Trash2 } from 'lucide-react';
import Badge from '../ui/Badge';
import Modal from '../ui/Modal';
import Form from '../ui/Form';
import { api } from '../../services/api';
import { run, useData } from '../../hooks/useData';
const statuses = ['Pending', 'In Progress', 'Completed'];
export default function TaskList({ tasks, reload }) {
  const [q, setQ] = useState(''), [status, setStatus] = useState('Active');
  const [selectedDate, setSelectedDate] = useState(() => new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Dhaka', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date()).replace(/\//g, '-'));
  const [editTask, setEditTask] = useState(null), [confirmAction, setConfirmAction] = useState(null);
  const [users] = useData('/users');
  const taskDate = date => new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Dhaka', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date(date)).replace(/\//g, '-');
  const shiftDate = amount => {
    const date = new Date(`${selectedDate}T12:00:00`);
    date.setDate(date.getDate() + amount);
    setSelectedDate(date.toISOString().slice(0, 10));
  };
  const today = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Dhaka', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date()).replace(/\//g, '-');
  const rows = tasks.flatMap(t => t.assignees.map(a => ({ t, a }))).filter(({ t, a }) => {
    const matchesStatus =
      status === 'All'
        || (status === 'Active' ? ['Pending', 'In Progress'].includes(a.status) : a.status === status);
    return matchesStatus
      && taskDate(t.dueDate) === selectedDate
      && `${t.title} ${a.user.name}`.toLowerCase().includes(q.toLowerCase());
  });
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
      </select>
      <button type="button" className="btn-outline" onClick={() => shiftDate(-1)}>Previous</button>
      <input type="date" className="input !w-44" value={selectedDate} onChange={e => setSelectedDate(e.target.value)} />
      <button type="button" className="btn-outline" onClick={() => setSelectedDate(today())}>Today</button>
      <button type="button" className="btn-outline" onClick={() => shiftDate(1)}>Next</button>
    </div>
    <div className="card overflow-x-auto"><table className="w-full min-w-[700px] text-left">
      <thead><tr>{['Task', 'Type', 'Employee', 'Due', 'Status', 'Remarks', 'Actions'].map(h => <th key={h} className="p-2">{h}</th>)}</tr></thead>
      <tbody>{rows.map(({ t, a }) => <tr key={t._id + a.user._id} className="border-t border-line">
        <td className="p-2"><Link className="font-medium text-primary" to={`/tasks/${t._id}`}>{t.title}</Link></td>
        <td className="p-2"><span className="rounded-full border border-line bg-page px-2 py-0.5 text-xs capitalize">{t.type || (t.template ? 'daily' : 'once')}</span></td>
        <td className="p-2">{a.user.name}</td>
        <td className="p-2">{new Date(t.dueDate).toLocaleString('en-GB', { timeZone: 'Asia/Dhaka', dateStyle: 'short', timeStyle: 'short' })}</td>
        <td className="p-2"><Badge text={a.status} /> {a.overdue && <Badge text="Overdue" />}</td><td className="p-2">{a.remarks || '-'}</td>
        <td className="p-2"><div className="flex justify-end gap-2">
          <button aria-label={`Edit ${t.title}`} title="Edit" onClick={() => setEditTask(t)}><Pencil size={17}/></button>
          <button aria-label={`Cancel ${t.title}`} title="Cancel" onClick={() => setConfirmAction({ id: t._id, type: 'cancel' })}><XCircle size={17}/></button>
          <button aria-label={`Delete ${t.title}`} title="Delete" className="text-red-600" onClick={() => setConfirmAction({ id: t._id, type: 'delete' })}><Trash2 size={17}/></button>
        </div></td></tr>)}
        {!rows.length && <tr><td colSpan={7} className="p-2 text-muted">No tasks match.</td></tr>}</tbody></table></div>
    <Modal open={Boolean(editTask)} onClose={() => setEditTask(null)} title="Edit task">
      {editTask && users && <Form label="Save changes" fields={[
        { name: 'title', text: 'Title', required: true, defaultValue: editTask.title },
        { name: 'description', text: 'Description', defaultValue: editTask.description },
        { name: 'assignees', text: 'Employees', checkboxDropdown: true, multiple: true, required: true, defaultValue: editTask.assignees.map(a => a.user._id), options: users.filter(u => u.role === 'Employee' && u.active).map(u => [u._id,u.name]) },
        { name: 'dueDate', text: 'Due date', type: 'date', required: true, defaultValue: editTask.dueDate ? taskDate(editTask.dueDate) : '' }
      ]} submit={async v => { await api(`/tasks/${editTask._id}`, 'PUT', v); setEditTask(null); if (reload) await reload(); }} />}
    </Modal>
    <Modal open={Boolean(confirmAction)} onClose={() => setConfirmAction(null)} title={confirmAction?.type === 'delete' ? 'Delete task?' : 'Cancel task?'} danger={confirmAction?.type === 'delete'}
      actions={<><button className="btn-outline" onClick={() => setConfirmAction(null)}>Keep</button><button className="btn" onClick={() => act(confirmAction.type)}>{confirmAction?.type === 'delete' ? 'Delete' : 'Cancel'}</button></>}>
      <p>{confirmAction?.type === 'delete' ? 'This task and its recurring schedule will be removed permanently.' : 'This task will be cancelled.'}</p>
    </Modal>
  </section>;
}
