import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Square, Trash2 } from 'lucide-react';
import Badge from '../components/ui/Badge';
import Modal from '../components/ui/Modal';
import { useData, run } from '../hooks/useData';
import { api } from '../services/api';

const typeLabels = {
  one_time: 'One-time',
  daily: 'Daily',
  custom: 'Custom dates',
};
const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const getToday = () => new Date(Date.now() + 6 * 36e5).toISOString().slice(0, 10);

const formatWhen = (a) =>
  a.type === 'custom'
    ? (a.dates || []).join(', ')
    : a.type === 'daily'
      ? `${(a.repeatDays || []).map((n) => dayNames[n]).join(', ')} from ${a.startDate}${a.endDate ? ` to ${a.endDate}` : ''}`
      : a.startDate;

export default function AssignmentsPage() {
  const today = getToday();
  const [search, setSearch] = useState('');
  const [dateFilter, setDateFilter] = useState(today);
  const [statusFilter, setStatusFilter] = useState('pending');
  const [typeFilter, setTypeFilter] = useState('all');
  const [stopping, setStopping] = useState(null);
  const [deleting, setDeleting] = useState(null);

  const [list, reload] = useData(dateFilter ? `/assignments?date=${dateFilter}` : '/assignments');

  if (!list) return <p>Loading...</p>;

  const canStop = (a) =>
    a.isActive &&
    (a.type === 'daily'
      ? !a.endDate || a.endDate > today
      : a.type === 'custom'
        ? (a.dates || []).some((d) => d > today)
        : a.startDate > today);

  const filtered = list.filter((a) => {
    const matchesType = typeFilter === 'all' || a.type === typeFilter;
    const text = [
      ...a.templateIds.filter(Boolean).map((t) => t.title),
      ...a.userIds.filter(Boolean).map((u) => u.name),
    ]
      .join(' ')
      .toLowerCase();
    const matchesSearch = text.includes(search.trim().toLowerCase());
    if (!matchesType || !matchesSearch) return false;

    const total = dateFilter ? a.dayTaskCount : a.taskCount;
    const pending = dateFilter ? a.dayPendingCount : a.pendingCount;
    const inProgress = dateFilter ? a.dayInProgressCount : a.inProgressCount;
    const completed = dateFilter ? a.dayCompletedCount : a.completedCount;

    if (dateFilter && statusFilter === 'all') return total > 0;
    if (statusFilter === 'pending') return pending > 0;
    if (statusFilter === 'in_progress') return inProgress > 0;
    if (statusFilter === 'completed') return total > 0 && completed === total;
    if (statusFilter === 'active') return a.isActive && (!dateFilter || total > 0);
    if (statusFilter === 'stopped') return !a.isActive && (!dateFilter || total > 0);
    return true;
  });

  const confirmStop = () =>
    run(async () => {
      await api(`/assignments/${stopping._id}`, 'PATCH', { isActive: false });
      setStopping(null);
      await reload();
    }, 'Assignment stopped.');

  const confirmDelete = () =>
    run(async () => {
      await api(`/assignments/${deleting._id}`, 'DELETE');
      setDeleting(null);
      await reload();
    }, 'Assignment deleted.');

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h1>Assignments</h1>
          <p className="text-muted">Manage assignments. Assignments with completed tasks cannot be deleted.</p>
        </div>
        <Link className="btn" to="/admin/assign">
          Assign tasks
        </Link>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <input
          className="input max-w-xs"
          placeholder="Search template or employee"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <input
          type="date"
          className="input max-w-[170px]"
          value={dateFilter}
          onChange={(e) => setDateFilter(e.target.value)}
        />
        <button
          type="button"
          className="btn-outline !h-11"
          onClick={() => setDateFilter(today)}
        >
          Today
        </button>
        {dateFilter && (
          <button
            type="button"
            className="btn-outline !h-11"
            onClick={() => setDateFilter('')}
          >
            All dates
          </button>
        )}
        <select
          className="input max-w-[170px]"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
        >
          <option value="pending">Pending</option>
          <option value="in_progress">In progress</option>
          <option value="completed">Completed</option>
          <option value="active">Active</option>
          <option value="stopped">Stopped</option>
          <option value="all">All statuses</option>
        </select>
        <select
          className="input max-w-[170px]"
          value={typeFilter}
          onChange={(e) => setTypeFilter(e.target.value)}
        >
          <option value="all">All types</option>
          <option value="one_time">One-time</option>
          <option value="daily">Daily</option>
          <option value="custom">Custom dates</option>
        </select>
        <span className="text-muted">{filtered.length} assignments</span>
      </div>

      <div className="card overflow-x-auto !p-0">
        <table className="w-full min-w-[780px] text-left">
          <thead className="bg-page">
            <tr>
              {['Templates', 'Employees', 'Type', 'Schedule', 'Tasks', 'Status', 'Actions'].map((h, i) => (
                <th key={h} className={`p-3 font-medium ${i === 6 ? 'text-right' : ''}`}>
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filtered.map((a) => {
              const hasCompleted = (a.completedCount || 0) > 0;
              const total = dateFilter ? a.dayTaskCount : a.taskCount;
              const pending = dateFilter ? a.dayPendingCount : a.pendingCount;
              const inProgress = dateFilter ? a.dayInProgressCount : a.inProgressCount;
              const completed = dateFilter ? a.dayCompletedCount : a.completedCount;
              const badge = !a.isActive
                ? 'Stopped'
                : total > 0 && completed === total
                  ? 'completed'
                  : inProgress > 0
                    ? 'in_progress'
                    : pending > 0
                      ? 'pending'
                      : 'active';
              return (
                <tr key={a._id} className="border-t border-line hover:bg-soft">
                  <td className="p-3 font-medium">
                    {a.templateIds.filter(Boolean).map((t) => t.title).join(', ') || '-'}
                  </td>
                  <td className="p-3">
                    {a.userIds.filter(Boolean).map((u) => u.name).join(', ') || '-'}
                  </td>
                  <td className="p-3">
                    <span className="rounded-full border border-line bg-page px-2 py-0.5 text-xs whitespace-nowrap">
                      {typeLabels[a.type] || a.type}
                    </span>
                  </td>
                  <td className="max-w-xs p-3 text-xs text-muted">{formatWhen(a)}</td>
                  <td className="p-3 text-xs whitespace-nowrap">
                    {total > 0 ? `${completed}/${total} done` : 'No tasks'}
                  </td>
                  <td className="p-3">
                    <Badge text={badge} />
                  </td>
                  <td className="p-3">
                    <div className="flex justify-end gap-2">
                      {canStop(a) && (
                        <button
                          type="button"
                          className="inline-flex h-9 items-center gap-1.5 rounded-full border border-amber-300 bg-white px-3 text-sm font-medium text-amber-700 hover:bg-amber-50"
                          onClick={() => setStopping(a)}
                        >
                          <Square size={14} />
                          Stop
                        </button>
                      )}
                      {hasCompleted ? (
                        <button
                          type="button"
                          disabled
                          title="Cannot delete because at least one task is completed"
                          className="inline-flex h-9 cursor-not-allowed items-center gap-1.5 rounded-full border border-line bg-page px-3 text-sm font-medium text-muted opacity-60"
                        >
                          <Trash2 size={14} />
                          Delete
                        </button>
                      ) : (
                        <button
                          type="button"
                          className="inline-flex h-9 items-center gap-1.5 rounded-full border border-red-200 bg-white px-3 text-sm font-medium text-red-600 hover:bg-red-50"
                          onClick={() => setDeleting(a)}
                        >
                          <Trash2 size={14} />
                          Delete
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              );
            })}
            {!filtered.length && (
              <tr>
                <td colSpan={7} className="p-6 text-center text-muted">
                  No assignments match the selected filters.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <Modal
        open={Boolean(stopping)}
        onClose={() => setStopping(null)}
        title="Stop assignment"
        danger
        actions={
          <>
            <button type="button" className="btn-outline" onClick={() => setStopping(null)}>
              Cancel
            </button>
            <button
              type="button"
              className="inline-flex h-10 items-center justify-center rounded-full bg-red-600 px-5 font-medium text-white hover:bg-red-700"
              onClick={confirmStop}
            >
              Stop assignment
            </button>
          </>
        }
      >
        <p>
          Stop <strong>{stopping?.templateIds.filter(Boolean).map((t) => t.title).join(', ')}</strong>?
          Untouched future tasks will be removed.
        </p>
      </Modal>

      <Modal
        open={Boolean(deleting)}
        onClose={() => setDeleting(null)}
        title="Delete assignment"
        danger
        actions={
          <>
            <button type="button" className="btn-outline" onClick={() => setDeleting(null)}>
              Cancel
            </button>
            <button
              type="button"
              className="inline-flex h-10 items-center justify-center rounded-full bg-red-600 px-5 font-medium text-white hover:bg-red-700"
              onClick={confirmDelete}
            >
              Delete
            </button>
          </>
        }
      >
        <p>
          Permanently delete{' '}
          <strong>{deleting?.templateIds.filter(Boolean).map((t) => t.title).join(', ')}</strong> and its{' '}
          {deleting?.taskCount || 0} uncompleted task{deleting?.taskCount === 1 ? '' : 's'}?
        </p>
      </Modal>
    </>
  );
}
