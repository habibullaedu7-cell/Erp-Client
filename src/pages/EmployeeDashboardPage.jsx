import StatCards from '../components/dashboard/StatCards';
import EmployeeTaskTable from '../components/tasks/EmployeeTaskTable';
import { useData } from '../hooks/useData';
export default function EmployeeDashboardPage() {
  const [tasks, reload] = useData('/tasks');
  if (!tasks) return <p>Loading...</p>;
  return <><h1 className="text-2xl font-semibold">Employee dashboard</h1><StatCards tasks={tasks} employee /><EmployeeTaskTable tasks={tasks} reload={reload} /></>;
}
