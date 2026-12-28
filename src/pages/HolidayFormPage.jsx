import { Link, useNavigate } from 'react-router-dom';
import Form from '../components/ui/Form';
import { api } from '../services/api';

const getToday = () => new Date(Date.now() + 6 * 36e5).toISOString().slice(0, 10);

export default function HolidayFormPage() {
  const today = getToday();
  const navigate = useNavigate();

  const addHoliday = async (body) => {
    await api('/holidays', 'POST', body);
    navigate('/admin/holidays');
  };

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h1>Add holiday</h1>
          <p className="text-muted">Add today or an upcoming holiday date.</p>
        </div>
        <Link className="btn-outline" to="/admin/holidays">
          Back to holidays
        </Link>
      </div>

      <Form
        label="Add holiday"
        fields={[
          { name: 'date', text: 'Date', type: 'date', min: today, required: true },
          { name: 'name', text: 'Holiday name', required: true, placeholder: 'e.g. Victory Day' },
        ]}
        submit={addHoliday}
        successMessage="Holiday added."
      />
    </>
  );
}
