import { Link, useParams } from 'react-router-dom';
import { useState } from 'react';
import StatCards from '../components/dashboard/StatCards';
import TaskList from '../components/tasks/TaskList';
import { run, useData } from '../hooks/useData';
import { api } from '../services/api';
import Modal from '../components/ui/Modal';
export default function EmployeeDetailsPage() {
  const { id } = useParams(), [users, reload] = useData('/users'), [tasks] = useData('/tasks');
  const [saved, setSaved] = useState(false);
  if (!users || !tasks) return <p>Loading...</p>;
  const u = users.find(x => x._id === id);
  if (!u) return <p>Employee not found.</p>;
  const own = tasks.map(t => ({ ...t, assignees: t.assignees.filter(a => a.user._id === id) })).filter(t => t.assignees.length);
  const update = body => run(async () => { await api(`/users/${id}`, 'PUT', body); await reload(); setSaved(true); });
  return <>
    <Modal open={saved} onClose={() => setSaved(false)} title="Changes saved">
      <p>Employee information was updated successfully.</p>
    </Modal>
    <h1 className="text-2xl font-semibold">{u.name}</h1>
    <div className="card space-y-1 text-sm"><p>{u.employeeId}, {u.designation}, {u.department?.name}</p><p>{u.email} {u.phone}</p><p>{u.active ? 'Active' : 'Inactive'}</p>
      <div className="flex gap-4 pt-2"><Link to="edit">Edit</Link><button onClick={() => update({ active: !u.active })}>{u.active ? 'Deactivate' : 'Activate'}</button>
        <button onClick={() => { const password = prompt('New password (8+ characters)'); if (password) update({ password }); }}>Reset password</button></div></div>
    <StatCards tasks={own} /><TaskList tasks={own} /></>;
}
