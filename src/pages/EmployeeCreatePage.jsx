import { Link, useNavigate } from 'react-router-dom';
import Form from '../components/ui/Form';
import { api } from '../services/api';

const fields = [
  { name: 'name', text: 'Full name', required: true, placeholder: 'e.g. Rahim Uddin' },
  { name: 'email', text: 'Email', type: 'email', required: true, placeholder: 'e.g. rahim@company.com' },
  { name: 'password', text: 'Temporary password', type: 'password', minLength: 8, required: true, placeholder: 'Minimum 8 characters' },
];

export default function EmployeeCreatePage() {
  const navigate = useNavigate();

  const createEmployee = async (values) => {
    await api('/users', 'POST', values);
    navigate('/admin/employees');
  };

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h1>Add employee</h1>
          <p className="text-muted">Create a new employee account.</p>
        </div>
        <Link className="btn-outline" to="/admin/employees">
          Back to employees
        </Link>
      </div>

      <Form
        label="Add employee"
        fields={fields}
        submit={createEmployee}
        successMessage="Employee added."
      />
    </>
  );
}
