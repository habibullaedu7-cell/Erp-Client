import Form from '../components/ui/Form';
import { useData } from '../hooks/useData';
import { api } from '../services/api';
export default function DepartmentsPage() {
  const [deps, reload] = useData('/departments');
  return <><h1 className="text-2xl font-semibold">Departments</h1>
    <Form label="Add department" fields={[{ name: 'name', text: 'Department name', required: true }]} submit={async v => { await api('/departments', 'POST', v); reload(); }} />
    <ul className="card space-y-2 text-sm">{(deps || []).map(d => <li key={d._id}>{d.name}</li>)}</ul></>;
}
