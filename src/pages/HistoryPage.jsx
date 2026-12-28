import { useState } from 'react';
import TaskTable from '../components/ui/TaskTable';
import { useData } from '../hooks/useData';

export default function HistoryPage() {
  const [page, setPage] = useState(0);
  const [data] = useData(`/my-tasks/history?page=${page}`);
  if (!data) return <p>Loading...</p>;
  return <>
    <h1>History</h1>
    <TaskTable tasks={data.tasks} />
    <div className="flex gap-3">
      <button className="btn-outline" disabled={!page} onClick={() => setPage(page - 1)}>Newer</button>
      <button className="btn-outline" disabled={!data.more} onClick={() => setPage(page + 1)}>Older</button>
    </div>
  </>;
}
