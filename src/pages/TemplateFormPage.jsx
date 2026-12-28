import { Link, useNavigate } from 'react-router-dom';
import Form from '../components/ui/Form';
import { api } from '../services/api';

const fields = [
  { name: 'title', text: 'Title', required: true, placeholder: 'e.g. Daily sales report' },
  { name: 'description', text: 'Description', placeholder: 'Optional instructions' },
];

export default function TemplateFormPage() {
  const navigate = useNavigate();

  const createTemplate = async (values) => {
    await api('/templates', 'POST', values);
    navigate('/admin/templates');
  };

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h1>Add task template</h1>
          <p className="text-muted">Create a reusable task template to assign to employees.</p>
        </div>
        <Link className="btn-outline" to="/admin/templates">
          Back to templates
        </Link>
      </div>

      <Form
        label="Create template"
        fields={fields}
        submit={createTemplate}
        successMessage="Task template created."
      />
    </>
  );
}
