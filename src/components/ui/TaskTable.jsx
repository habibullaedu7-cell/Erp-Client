import Badge from './Badge';

export default function TaskTable({ tasks, showEmployee }) {
  return <div className="card overflow-x-auto !p-0">
    <table className="w-full text-left">
      <thead className="bg-page"><tr>{['Date', ...(showEmployee ? ['Employee'] : []), 'Task', 'Status'].map(h => <th key={h} className="p-3 font-medium">{h}</th>)}</tr></thead>
      <tbody>
        {tasks.map(t => <tr key={t._id} className="border-t border-line">
          <td className="whitespace-nowrap p-3">{t.date}</td>
          {showEmployee && <td className="p-3">{t.userId?.name}</td>}
          <td className="p-3">{t.title}</td>
          <td className="p-3"><Badge text={t.shown} /></td>
        </tr>)}
        {!tasks.length && <tr><td colSpan={4} className="p-6 text-center text-muted">No tasks found.</td></tr>}
      </tbody>
    </table>
  </div>;
}
