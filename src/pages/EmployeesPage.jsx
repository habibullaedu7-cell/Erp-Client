import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Pencil, Plus } from 'lucide-react';
import Badge from '../components/ui/Badge';
import Form from '../components/ui/Form';
import Modal from '../components/ui/Modal';
import { useData, run } from '../hooks/useData';
import { api } from '../services/api';

const editFields = (u = {}) => [
  { name: 'name', text: 'Full name', required: true, defaultValue: u.name },
  { name: 'email', text: 'Email', type: 'email', required: true, defaultValue: u.email },
  { name: 'password', text: 'New password (optional)', type: 'password', minLength: 8 },
];

export default function EmployeesPage() {
  const [users, reload] = useData('/users');
  const [search, setSearch] = useState('');
  const [editing, setEditing] = useState(null);

  if (!users) return <p>Loading...</p>;

  const filtered = users.filter((u) =>
    `${u.name} ${u.email || ''}`.toLowerCase().includes(search.trim().toLowerCase())
  );

  const updateEmployee = async (values) => {
    const body = { ...values };
    if (!body.password) delete body.password;
    await api(`/users/${editing._id}`, 'PATCH', body);
    setEditing(null);
    await reload();
  };

  const toggleActive = (u) =>
    run(
      async () => {
        await api(`/users/${u._id}`, 'PATCH', { isActive: !u.isActive });
        await reload();
      },
      u.isActive ? 'Employee disabled.' : 'Employee enabled.'
    );

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h1>Employees</h1>
          <p className="text-muted">Manage all employee accounts.</p>
        </div>
        <Link className="btn" to="/admin/employees/new">
          <Plus size={16} />
          Add employee
        </Link>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <input
          className="input max-w-xs"
          placeholder="Search employees"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <span className="text-muted">{filtered.length} employees</span>
      </div>

      <div className="card overflow-x-auto !p-0">
        <table className="w-full text-left">
          <thead className="bg-page">
            <tr>
              {['Name', 'Email', 'Status', 'Actions'].map((h, i) => (
                <th key={h} className={`p-3 font-medium ${i === 3 ? 'text-right' : ''}`}>
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filtered.map((u) => (
              <tr key={u._id} className="border-t border-line hover:bg-soft">
                <td className="p-3 font-medium">{u.name}</td>
                <td className="p-3 text-muted">{u.email || '-'}</td>
                <td className="p-3">
                  <Badge text={u.isActive ? 'active' : 'disabled'} />
                </td>
                <td className="p-3">
                  <div className="flex justify-end gap-2">
                    <button
                      type="button"
                      className="btn-outline !h-9 !px-3"
                      onClick={() => setEditing(u)}
                    >
                      <Pencil size={15} />
                      Edit
                    </button>
                    <button
                      type="button"
                      className={`inline-flex h-9 items-center rounded-full border bg-white px-3 text-sm font-medium ${
                        u.isActive
                          ? 'border-red-200 text-red-600 hover:bg-red-50'
                          : 'border-primary text-primary hover:bg-soft'
                      }`}
                      onClick={() => toggleActive(u)}
                    >
                      {u.isActive ? 'Disable' : 'Enable'}
                    </button>
                  </div>
                </td>
              </tr>
            ))}
            {filtered.length === 0 && (
              <tr>
                <td colSpan={4} className="p-6 text-center text-muted">
                  No employees found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <Modal open={Boolean(editing)} onClose={() => setEditing(null)} title="Edit employee">
        {editing && (
          <Form
            key={editing._id}
            label="Save changes"
            fields={editFields(editing)}
            submit={updateEmployee}
            successMessage="Employee updated."
          />
        )}
      </Modal>
    </>
  );
}
