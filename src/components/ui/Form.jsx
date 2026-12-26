import { run } from '../../hooks/useData';
export default function Form({ fields, submit, label }) {
  async function onSubmit(e) {
    e.preventDefault();
    const form = e.target, data = new FormData(form), values = Object.fromEntries(data);
    fields.forEach(f => { if (f.multiple) values[f.name] = data.getAll(f.name); });
    await run(async () => { await submit(values); form.reset(); });
  }
  return <form onSubmit={onSubmit} className="card grid gap-3 sm:grid-cols-2">
    {fields.map(({ name, text, options, ...p }) => <label key={name} className="text-sm">{text}
      {options ? <select name={name} className="input" {...p}>{options.map(([v, t]) => <option key={v} value={v}>{t}</option>)}</select>
        : <input name={name} className="input" {...p} />}</label>)}
    <button className="btn self-end">{label}</button>
  </form>;
}
