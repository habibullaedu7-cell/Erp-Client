const styles = { pending: ['Pending', '#E6A23C'], in_progress: ['In progress', '#3984C6'], completed: ['Completed', '#198754'],
  missed: ['Missed', '#DC4545'], active: ['Active', '#198754'], disabled: ['Disabled', '#DC4545'] };
export default function Badge({ text }) {
  const [label, color] = styles[text] || [text, '#737D78'];
  return <span className="inline-flex items-center gap-1.5 rounded-full border border-line px-2 py-0.5 text-xs font-medium">
    <i className="size-2 rounded-full" style={{ background: color }} />{label}</span>;
}
