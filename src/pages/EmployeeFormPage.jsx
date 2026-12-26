import { useNavigate, useParams } from 'react-router-dom';
import Form from '../components/ui/Form';
import { useData } from '../hooks/useData';
import { api } from '../services/api';
export default function EmployeeFormPage() {
  const { id } = useParams(), go = useNavigate();
  const [users] = useData('/users'), [deps] = useData('/departments');
  if (!users || !deps) return <p>Loading...</p>;
  const u = users.find(x => x._id === id) || {};
  const f = (name, text, extra) => ({ name, text, required: true, defaultValue: u[name], ...extra });
  return <><h1 className="text-2xl font-semibold">{id ? 'Edit employee' : 'New employee'}</h1>
    <Form label="Save employee" submit={async v => { await api(id ? `/users/${id}` : '/users', id ? 'PUT' : 'POST', v); go('/admin/employees'); }}
      fields={[f('employeeId', 'Employee ID'), f('name', 'Full name'), f('email', 'Email', { type: 'email' }), f('designation', 'Designation'), f('phone', 'Phone'),
        f('department', 'Department', { options: deps.map(d => [d._id, d.name]), defaultValue: u.department?._id }),
        f('joiningDate', 'Joining date', { type: 'date', defaultValue: u.joiningDate?.slice(0, 10) }),
        ...(id ? [] : [f('password', 'Temporary password', { type: 'password', minLength: 8 })])]} /></>;
}
