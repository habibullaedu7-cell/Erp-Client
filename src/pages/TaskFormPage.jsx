import { useNavigate, useParams } from 'react-router-dom';
import Form from '../components/ui/Form';
import { useData } from '../hooks/useData';
import { api } from '../services/api';
const day = d => d ? new Date(new Date(d).getTime() + 6 * 36e5).toISOString().slice(0, 10) : '';
export default function TaskFormPage() {
  const { id } = useParams(), go = useNavigate();
  const [users] = useData('/users'), [tasks] = useData('/tasks');
  if (!users || !tasks) return <p>Loading...</p>;
  const t = tasks.find(x => x._id === id) || {};
  const f = (name, text, extra) => ({ name, text, required: true, defaultValue: t[name], ...extra });
  return <><h1 className="text-2xl font-semibold">{id ? 'Edit task' : 'Assign task'}</h1>
    <Form key={id || 'new'} label="Save task" submit={async v => { await api(id ? `/tasks/${id}` : '/tasks', id ? 'PUT' : 'POST', v); go('/tasks'); }}
      fields={[f('title', 'Title'), f('description', 'Description'), f('priority', 'Priority', { options: ['Low','Medium','High','Urgent'].map(x => [x, x]), defaultValue: t.priority || 'Medium' }),
        f('startDate', 'Start date', { type: 'date', required: false, defaultValue: day(t.startDate) }), f('dueDate', 'Due date', { type: 'date', defaultValue: day(t.dueDate) }),
        f('assignees', 'Employees (Ctrl/Cmd for several)', { multiple: true, defaultValue: t.assignees?.map(a => a.user._id) || [], options: users.filter(u => u.role === 'Employee' && u.active).map(u => [u._id, u.name]) })]} /></>;
}
