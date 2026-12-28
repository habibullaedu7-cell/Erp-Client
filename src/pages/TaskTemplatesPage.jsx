import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import Form from '../components/ui/Form';
import Modal from '../components/ui/Modal';
import { useData, run } from '../hooks/useData';
import { api } from '../services/api';

const templateFields = (defaults = {}) => [
  { name: 'title', text: 'Title', required: true, placeholder: 'e.g. Daily sales report', defaultValue: defaults.title || '' },
  { name: 'description', text: 'Description', placeholder: 'Optional instructions', defaultValue: defaults.description || '' },
];

export default function TaskTemplatesPage() {
  const [templates, reload] = useData('/templates');
  const [search, setSearch] = useState('');
  const [editing, setEditing] = useState(null);
  const [deleting, setDeleting] = useState(null);

  if (!templates) return <p>Loading...</p>;

  const filtered = templates.filter((t) => t.isActive).filter((t) => {
    const text = `${t.title} ${t.description || ''}`.toLowerCase();
    return text.includes(search.trim().toLowerCase());
  });

  const updateTemplate = async (values) => {
    await api(`/templates/${editing._id}`, 'PATCH', values);
    setEditing(null);
    await reload();
  };

  const confirmDelete = () =>
    run(async () => {
      await api(`/templates/${deleting._id}`, 'PATCH', { isActive: false });
      setDeleting(null);
      await reload();
    }, 'Task template disabled.');

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h1>Task templates</h1>
          <p className="text-muted">Create reusable tasks to assign to employees.</p>
        </div>
        <Link className="btn" to="/admin/templates/new">
          <Plus size={16} />
          Add template
        </Link>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <input
          className="input max-w-xs"
          placeholder="Search templates"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <span className="text-muted">{filtered.length} templates</span>
      </div>

      <div className="card overflow-x-auto !p-0">
        <table className="w-full text-left">
          <thead className="bg-page">
            <tr>
              {['Title', 'Description', 'Actions'].map((h, i) => (
                <th key={h} className={`p-3 font-medium ${i === 2 ? 'text-right' : ''}`}>
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filtered.map((t) => (
              <tr key={t._id} className="border-t border-line hover:bg-soft">
                <td className="p-3 font-medium">{t.title}</td>
                <td className="max-w-md truncate p-3 text-muted">{t.description || '-'}</td>
                <td className="p-3">
                  <div className="flex justify-end gap-2">
                    <button
                      type="button"
                      className="btn-outline !h-9 !px-3"
                      onClick={() => setEditing(t)}
                    >
                      <Pencil size={15} />
                      Edit
                    </button>
                    <button
                      type="button"
                      className="inline-flex h-9 items-center gap-1.5 rounded-full border border-red-200 bg-white px-3 text-sm font-medium text-red-600 hover:bg-red-50"
                      onClick={() => setDeleting(t)}
                    >
                      <Trash2 size={15} />
                      Disable
                    </button>
                  </div>
                </td>
              </tr>
            ))}
            {filtered.length === 0 && (
              <tr>
                <td colSpan={3} className="p-6 text-center text-muted">
                  No task templates found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <Modal open={Boolean(editing)} onClose={() => setEditing(null)} title="Edit task template">
        {editing && (
          <Form
            key={editing._id}
            label="Save changes"
            fields={templateFields(editing)}
            submit={updateTemplate}
            successMessage="Task template updated."
          />
        )}
      </Modal>

      <Modal
        open={Boolean(deleting)}
        onClose={() => setDeleting(null)}
        title="Disable task template"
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
              Disable
            </button>
          </>
        }
      >
        <p>
          Remove <strong>{deleting?.title}</strong> from available task templates? Existing recurring
          tasks already created stay. No new tasks are created from it.
        </p>
      </Modal>
    </>
  );
}
