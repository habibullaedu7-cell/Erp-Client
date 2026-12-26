const colors = { Completed: '#198754', Active: '#198754', Overdue: '#DC4545', Inactive: '#DC4545', Cancelled: '#DC4545',
  Pending: '#E6A23C', 'On Hold': '#E6A23C', 'Submitted for Review': '#E6A23C', 'Revision Required': '#E6A23C', 'In Progress': '#3984C6' };
export default ({ text }) => <span className="inline-flex items-center gap-1.5 rounded-full border border-line px-2 py-0.5 text-xs font-medium">
  <i className="size-2 rounded-full" style={{ background: colors[text] }} />{text}</span>;
