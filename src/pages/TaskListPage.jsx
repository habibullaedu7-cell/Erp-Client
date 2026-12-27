import TaskList from '../components/tasks/TaskList';
import EmployeeTaskTable from '../components/tasks/EmployeeTaskTable';
import { useData } from '../hooks/useData';
export default function TaskListPage({ user }) {
  const [tasks, reload] = useData('/tasks');
  return <><h1 className="text-2xl font-semibold">Tasks</h1>{!tasks ? <p>Loading...</p>
    : user.role === 'Admin' ? <TaskList tasks={tasks} reload={reload} /> : <EmployeeTaskTable tasks={tasks} reload={reload} />}</>;
}
