import { useEffect, useRef, useState } from 'react';
import { run } from '../../hooks/useData';

function CheckboxDropdown({ field }) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef(null);
  const initial = field.defaultValue ? [].concat(field.defaultValue) : [];
  const [selected, setSelected] = useState(initial.map(String));
  useEffect(() => {
    if (!open) return;
    const closeOnOutsideClick = event => {
      if (containerRef.current && !containerRef.current.contains(event.target)) setOpen(false);
    };
    document.addEventListener('mousedown', closeOnOutsideClick);
    return () => document.removeEventListener('mousedown', closeOnOutsideClick);
  }, [open]);
  const selectedNames = field.options.filter(([value]) => selected.includes(String(value))).map(([, label]) => label);
  const toggle = value => setSelected(current =>
    current.includes(String(value))
      ? current.filter(item => item !== String(value))
      : [...current, String(value)]
  );
  return <div ref={containerRef} className="relative">
    <button type="button" className="input flex items-center justify-between text-left" onClick={() => setOpen(v => !v)}>
      <span className={selectedNames.length ? 'truncate' : 'text-muted'}>
        {selectedNames.length ? selectedNames.join(', ') : 'Select employees'}
      </span>
      <span aria-hidden="true">▼</span>
    </button>
    {open && <div className="absolute z-20 mt-1 max-h-36 w-full overflow-y-auto rounded-lg border border-line bg-white p-2 shadow-lg">
      {field.options.map(([value, label]) => <label key={value} className="flex items-center gap-2 rounded px-2 py-2 hover:bg-soft">
        <input type="checkbox" name={field.name} value={value} checked={selected.includes(String(value))} onChange={() => toggle(value)} />
        <span>{label}</span>
      </label>)}
    </div>}
  </div>;
}

export default function Form({ fields, submit, label }) {
  async function onSubmit(e) {
    e.preventDefault();
    const form = e.target, data = new FormData(form), values = Object.fromEntries(data);
    fields.forEach(f => { if (f.multiple) values[f.name] = data.getAll(f.name); });
    await run(async () => { await submit(values); form.reset(); });
  }
  return <form onSubmit={onSubmit} className="card grid gap-3 sm:grid-cols-2">
    {fields.map(({ name, text, options, checkboxDropdown, multiple, ...p }) => <label key={name} className="text-sm">{text}
      {checkboxDropdown ? <CheckboxDropdown field={{ name, options, defaultValue: p.defaultValue }} />
        : options ? <select name={name} className="input" multiple={multiple} {...p}>{options.map(([v, t]) => <option key={v} value={v}>{t}</option>)}</select>
        : <input name={name} className="input" {...p} />}</label>)}
    <button className="btn self-end">{label}</button>
  </form>;
}
