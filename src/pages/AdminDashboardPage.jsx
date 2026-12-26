import StatCards from '../components/dashboard/StatCards';
import TaskList from '../components/tasks/TaskList';
import { useData } from '../hooks/useData';
export default function AdminDashboardPage() {
  const [tasks] = useData('/tasks');
  if (!tasks) return <p>Loading...</p>;
  return <><h1 className="text-2xl font-semibold">Admin dashboard</h1><StatCards tasks={tasks} /><TaskList tasks={tasks} /></>;
}
