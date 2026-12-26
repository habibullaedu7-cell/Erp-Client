import TaskList from '../components/tasks/TaskList';
import { useData } from '../hooks/useData';
export default function TaskListPage() {
  const [tasks] = useData('/tasks');
  return <><h1 className="text-2xl font-semibold">Tasks</h1>{tasks ? <TaskList tasks={tasks} /> : <p>Loading...</p>}</>;
}
