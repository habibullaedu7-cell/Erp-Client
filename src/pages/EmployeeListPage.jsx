import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus } from 'lucide-react';
import Badge from '../components/ui/Badge';
import { useData } from '../hooks/useData';

export default function EmployeeListPage() {
  const [users] = useData('/users');
  const [q, setQ] = useState('');
  const [page, setPage] = useState(0);

  const found = (users || []).filter(
    (u) =>
      u.role === 'Employee' &&
      `${u.employeeId} ${u.name} ${u.email || ''}`.toLowerCase().includes(q.toLowerCase())
  );

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h1>Employee list</h1>
          <p className="text-muted">Manage all employee records.</p>
        </div>
        <Link className="btn" to="new">
          <Plus size={16} />
          Add employee
        </Link>
      </div>

      <input
        className="input max-w-xs"
        placeholder="Search employee"
        value={q}
        onChange={(e) => {
          setQ(e.target.value);
          setPage(0);
        }}
      />

      <div className="card overflow-x-auto !p-0">
        <table className="w-full text-left">
          <thead className="bg-page">
            <tr>
              {['ID', 'Employee', 'Email', 'Status'].map((h) => (
                <th key={h} className="p-3 font-medium">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {found.slice(page * 10, page * 10 + 10).map((u) => (
              <tr key={u._id} className="border-t border-line hover:bg-soft">
                <td className="p-3">{u.employeeId}</td>
                <td className="p-3">
                  <Link className="font-medium hover:underline" to={u._id}>
                    {u.name}
                  </Link>
                </td>
                <td className="p-3">{u.email || '-'}</td>
                <td className="p-3">
                  <Badge text={u.active ? 'Active' : 'Inactive'} />
                </td>
              </tr>
            ))}
            {found.length === 0 && (
              <tr>
                <td colSpan={4} className="p-6 text-center text-muted">
                  No employees found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <div className="flex items-center gap-3">
        <button
          className="btn-outline"
          disabled={!page}
          onClick={() => setPage(page - 1)}
        >
          Previous
        </button>
        <span>{found.length} employees</span>
        <button
          className="btn-outline"
          disabled={(page + 1) * 10 >= found.length}
          onClick={() => setPage(page + 1)}
        >
          Next
        </button>
      </div>
    </>
  );
}