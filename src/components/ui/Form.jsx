import { useEffect, useRef, useState } from 'react';
import { run } from '../../hooks/useData';

function CheckboxDropdown({ field }) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState('');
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
  const filteredOptions = field.options.filter(([, label]) =>
    String(label).toLowerCase().includes(search.toLowerCase())
  );
  return <div ref={containerRef} className="relative">
    {selected.map(value => <input key={`hidden-${value}`} type="hidden" name={field.name} value={value} />)}
    <button type="button" className="input flex items-center justify-between text-left" onClick={() => setOpen(v => !v)}>
      <span className={selectedNames.length ? 'truncate' : 'text-muted'}>
        {selectedNames.length ? selectedNames.join(', ') : 'Select employees'}
      </span>
      <span aria-hidden="true">▼</span>
    </button>
    {open && <div className="absolute z-20 mt-1 w-full rounded-lg border border-line bg-white p-2 shadow-lg">
      <input
        type="search"
        className="input mb-2"
        placeholder={`Search ${field.label.toLowerCase()}`}
        value={search}
        onChange={event => setSearch(event.target.value)}
      />
      <div className="max-h-36 overflow-y-auto">
      {filteredOptions.map(([value, label]) => <label key={value} className="flex cursor-pointer items-center gap-2 rounded px-2 py-2 hover:bg-soft">
        <input type="checkbox" value={value} checked={selected.includes(String(value))} onChange={() => toggle(value)} />
        <span>{label}</span>
      </label>)}
      {!filteredOptions.length && <p className="px-2 py-3 text-center text-muted">No matches found.</p>}
      </div>
    </div>}
  </div>;
}

// A <label> around the dropdown would forward stray clicks to its button
const Tag = ({ checkbox, children }) => checkbox ? <div className="text-sm">{children}</div> : <label className="text-sm">{children}</label>;

export default function Form({ fields, submit, label, successMessage }) {
  async function onSubmit(e) {
    e.preventDefault();
    const form = e.target, data = new FormData(form), values = Object.fromEntries(data);
    fields.forEach(f => {
      if (f.multiple) values[f.name] = data.getAll(f.name);
    });
    await run(async () => {
      fields.forEach(f => {
        if (f.checkboxDropdown && f.required && !values[f.name]?.length) throw new Error(`Select at least one ${f.text.toLowerCase()}`);
      });
      await submit(values); form.reset();
    }, successMessage);
  }
  return <form onSubmit={onSubmit} className="card grid gap-3 sm:grid-cols-2">
    {fields.map(({ name, text, options, checkboxDropdown, multiple, ...p }) => <Tag checkbox={checkboxDropdown} key={name}>{text}
      {checkboxDropdown ? <CheckboxDropdown field={{ name, options, label: text, defaultValue: p.defaultValue }} />
        : options ? <select name={name} className="input" multiple={multiple} {...p}>{options.map(([v, t]) => <option key={v} value={v}>{t}</option>)}</select>
        : <input name={name} className="input" {...p} />}</Tag>)}
    <button className="btn self-end">{label}</button>
  </form>;
}
