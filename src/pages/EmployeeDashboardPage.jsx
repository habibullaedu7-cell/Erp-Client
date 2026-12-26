import StatCards from '../components/dashboard/StatCards';
import TaskList from '../components/tasks/TaskList';
import { useData } from '../hooks/useData';
export default function EmployeeDashboardPage() {
  const [tasks] = useData('/tasks');
  if (!tasks) return <p>Loading...</p>;
  return <><h1 className="text-2xl font-semibold">Employee dashboard</h1><StatCards tasks={tasks} /><TaskList tasks={tasks} /></>;
}
