import { Link, useParams } from 'react-router-dom';
import { useState } from 'react';
import { Pause, Play, Square } from 'lucide-react';
import StatCards from '../components/dashboard/StatCards';
import TaskList from '../components/tasks/TaskList';
import Badge from '../components/ui/Badge';
import Modal from '../components/ui/Modal';
import { run, useData } from '../hooks/useData';
import { api } from '../services/api';

const formatDhakaDate = (date) =>
  new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Dhaka',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  })
    .format(new Date(date))
    .replace(/\//g, '-');

export default function EmployeeDetailsPage() {
  const { id } = useParams();
  const [users, reload] = useData('/users');
  const [tasks] = useData('/tasks');
  const [assignments, reloadAssignments] = useData('/task-assignments');
  const [saved, setSaved] = useState(false);
  const [stopping, setStopping] = useState(null);

  if (!users || !tasks || !assignments) return <p>Loading...</p>;
  const u = users.find((x) => x._id === id);
  if (!u) return <p>Employee not found.</p>;

  const todayStr = formatDhakaDate(new Date());

  const own = tasks
    .map((t) => ({ ...t, assignees: t.assignees.filter((a) => a.user._id === id) }))
    .filter((t) => t.assignees.length);

  const recurring = assignments.filter(
    (a) => a.isActive && a.assignees.some((person) => String(person._id || person) === id)
  );

  const getTodayEntry = (assignment) => {
    const task = own.find(
      (t) =>
        String(t.template) === String(assignment._id) && formatDhakaDate(t.dueDate) === todayStr
    );
    return task ? { task, entry: task.assignees[0] } : null;
  };

  const update = (body) =>
    run(async () => {
      await api(`/users/${id}`, 'PUT', body);
      await reload();
      setSaved(true);
    });

  const togglePause = (a) =>
    run(
      async () => {
        await api(`/task-assignments/${a._id}/${a.paused ? 'resume' : 'pause'}`, 'PATCH');
        await reloadAssignments();
      },
      a.paused ? 'Task resumed.' : 'Task paused.'
    );

  const confirmStop = () =>
    run(async () => {
      await api(`/task-assignments/${stopping._id}/stop`, 'PATCH');
      setStopping(null);
      await reloadAssignments();
    }, 'Task stopped.');

  return (
    <>
      <Modal open={saved} onClose={() => setSaved(false)} title="Changes saved">
        <p>Employee information was updated successfully.</p>
      </Modal>

      <Modal
        open={Boolean(stopping)}
        onClose={() => setStopping(null)}
        title="Stop recurring task"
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
              Stop task
            </button>
          </>
        }
      >
        <p>
          Permanently stop <strong>{stopping?.title}</strong> ({stopping?.frequency})?
          {stopping?.assignees?.length > 1 && (
            <> This schedule is shared with {stopping.assignees.length} employees and will stop for all of them.</>
          )}
        </p>
      </Modal>

      <h1 className="text-2xl font-semibold">{u.name}</h1>

      <div className="card space-y-1 text-sm">
        <p>{u.employeeId}</p>
        <p>{u.email}</p>
        <p>{u.active ? 'Active' : 'Inactive'}</p>
        <div className="flex gap-4 pt-2">
          <Link to="edit">Edit</Link>
          <button onClick={() => update({ active: !u.active })}>
            {u.active ? 'Deactivate' : 'Activate'}
          </button>
          <button
            onClick={() => {
              const password = prompt('New password (8+ characters)');
              if (password) update({ password });
            }}
          >
            Reset password
          </button>
        </div>
      </div>

      {recurring.length > 0 && (
        <section className="card space-y-3 overflow-x-auto">
          <div>
            <h2 className="text-base font-semibold">Active daily &amp; repeated tasks</h2>
            <p className="text-xs text-muted">
              Shows all active recurring schedules even after today&apos;s task is completed. Fridays and public holidays are skipped automatically.
            </p>
          </div>
          <table className="w-full min-w-[700px] text-left">
            <thead className="bg-page">
              <tr>
                {['Task', 'Type', 'Schedule Status', "Today's Status", 'Start Date', 'Actions'].map((h, i) => (
                  <th key={h} className={`p-3 font-medium ${i === 5 ? 'text-right' : ''}`}>
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {recurring.map((a) => {
                const todayInfo = getTodayEntry(a);
                return (
                  <tr key={a._id} className="border-t border-line hover:bg-soft">
                    <td className="p-3">
                      <div className="font-medium">{a.title}</div>
                      {a.description && <p className="text-xs text-muted">{a.description}</p>}
                      {a.assignees.length > 1 && (
                        <p className="text-xs text-muted">Shared with {a.assignees.length} employees</p>
                      )}
                    </td>
                    <td className="p-3">
                      <span className="rounded-full border border-line bg-page px-2 py-0.5 text-xs capitalize">
                        {a.frequency}
                      </span>
                    </td>
                    <td className="p-3">
                      <Badge text={a.paused ? 'Paused' : 'Active'} />
                    </td>
                    <td className="p-3">
                      {todayInfo ? (
                        <Link to={`/tasks/${todayInfo.task._id}`} className="hover:underline">
                          <Badge text={todayInfo.entry.status} />
                        </Link>
                      ) : (
                        <span className="text-xs text-muted">No task today</span>
                      )}
                    </td>
                    <td className="p-3 text-xs text-muted">
                      {a.startDate}
                      {a.endDate ? ` → ${a.endDate}` : ''}
                    </td>
                    <td className="p-3">
                      <div className="flex justify-end gap-2">
                        <button
                          type="button"
                          className={`inline-flex h-9 items-center gap-1.5 rounded-full border px-3 text-sm font-medium ${
                            a.paused
                              ? 'border-primary bg-white text-primary hover:bg-soft'
                              : 'border-amber-300 bg-white text-amber-700 hover:bg-amber-50'
                          }`}
                          onClick={() => togglePause(a)}
                        >
                          {a.paused ? <Play size={14} /> : <Pause size={14} />}
                          {a.paused ? 'Resume' : 'Pause'}
                        </button>
                        <button
                          type="button"
                          className="inline-flex h-9 items-center gap-1.5 rounded-full border border-red-200 bg-white px-3 text-sm font-medium text-red-600 hover:bg-red-50"
                          onClick={() => setStopping(a)}
                        >
                          <Square size={14} />
                          Stop
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </section>
      )}

      <StatCards tasks={own} />
      <TaskList tasks={own} />
    </>
  );
}
