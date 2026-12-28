import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Trash2 } from 'lucide-react';
import Badge from '../components/ui/Badge';
import Modal from '../components/ui/Modal';
import { useData, run } from '../hooks/useData';
import { api } from '../services/api';

const getToday = () => new Date(Date.now() + 6 * 36e5).toISOString().slice(0, 10);

export default function HolidaysPage() {
  const today = getToday();
  const [holidays, reload] = useData('/holidays');
  const [search, setSearch] = useState('');
  const [removing, setRemoving] = useState(null);

  if (!holidays) return <p>Loading...</p>;

  const filtered = holidays.filter((h) =>
    `${h.date} ${h.name || ''}`.toLowerCase().includes(search.trim().toLowerCase())
  );

  const confirmRemove = () =>
    run(async () => {
      await api(`/holidays/${removing._id}`, 'DELETE');
      setRemoving(null);
      await reload();
    }, 'Holiday removed.');

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h1>Holidays</h1>
          <p className="text-muted">Manage upcoming holidays. Tasks are skipped or blocked on active holiday dates.</p>
        </div>
        <Link className="btn" to="/admin/holidays/new">
          <Plus size={16} />
          Add holiday
        </Link>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <input
          className="input max-w-xs"
          placeholder="Search holidays"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <span className="text-muted">{filtered.length} holidays</span>
      </div>

      <div className="card overflow-x-auto !p-0">
        <table className="w-full text-left">
          <thead className="bg-page">
            <tr>
              {['Date', 'Name', 'Status', 'Actions'].map((h, i) => (
                <th key={h} className={`p-3 font-medium ${i === 3 ? 'text-right' : ''}`}>
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filtered.map((h) => {
              const isPast = h.date < today;
              return (
                <tr key={h._id} className="border-t border-line hover:bg-soft">
                  <td className="whitespace-nowrap p-3 font-medium">{h.date}</td>
                  <td className="p-3">{h.name}</td>
                  <td className="p-3">
                    <Badge text={isPast ? 'Past' : 'active'} />
                  </td>
                  <td className="p-3">
                    <div className="flex justify-end">
                      {!isPast ? (
                        <button
                          type="button"
                          className="inline-flex h-9 items-center gap-1.5 rounded-full border border-red-200 bg-white px-3 text-sm font-medium text-red-600 hover:bg-red-50"
                          onClick={() => setRemoving(h)}
                        >
                          <Trash2 size={14} />
                          Remove
                        </button>
                      ) : (
                        <span className="text-xs text-muted">Past</span>
                      )}
                    </div>
                  </td>
                </tr>
              );
            })}
            {!filtered.length && (
              <tr>
                <td colSpan={4} className="p-6 text-center text-muted">
                  No holidays found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <Modal
        open={Boolean(removing)}
        onClose={() => setRemoving(null)}
        title="Remove holiday"
        danger
        actions={
          <>
            <button type="button" className="btn-outline" onClick={() => setRemoving(null)}>
              Cancel
            </button>
            <button
              type="button"
              className="inline-flex h-10 items-center justify-center rounded-full bg-red-600 px-5 font-medium text-white hover:bg-red-700"
              onClick={confirmRemove}
            >
              Remove
            </button>
          </>
        }
      >
        <p>
          Remove <strong>{removing?.name}</strong> ({removing?.date})? Tasks will be allowed on this date again.
        </p>
      </Modal>
    </>
  );
}
