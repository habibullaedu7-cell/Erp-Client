import { useEffect, useRef, useState } from 'react';

export default function CheckboxMultiSelect({ items, selected, setSelected, placeholder, searchPlaceholder, emptyText }) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState('');
  const ref = useRef(null);

  useEffect(() => {
    if (!open) return;
    const onOutside = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener('mousedown', onOutside);
    return () => document.removeEventListener('mousedown', onOutside);
  }, [open]);

  const toggle = (id) =>
    setSelected((cur) => (cur.includes(id) ? cur.filter((x) => x !== id) : [...cur, id]));

  const filtered = items.filter((item) =>
    `${item.label} ${item.subtitle || ''}`.toLowerCase().includes(search.trim().toLowerCase())
  );

  const selectedNames = items
    .filter((item) => selected.includes(item.id))
    .map((item) => item.label);

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        className="input flex items-center justify-between text-left"
        onClick={() => setOpen((v) => !v)}
      >
        <span className={selectedNames.length ? 'truncate' : 'text-muted'}>
          {selectedNames.length
            ? `${selectedNames.length} selected: ${selectedNames.join(', ')}`
            : placeholder}
        </span>
        <span aria-hidden="true">▼</span>
      </button>
      {open && (
        <div className="absolute z-20 mt-1 w-full rounded-lg border border-line bg-white p-2 shadow-lg">
          <input
            type="search"
            className="input mb-2"
            placeholder={searchPlaceholder}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <div className="max-h-48 overflow-y-auto">
            {filtered.map((item) => (
              <label
                key={item.id}
                className="flex cursor-pointer items-start gap-2 rounded px-2 py-2 hover:bg-soft"
              >
                <input
                  type="checkbox"
                  className="mt-0.5"
                  checked={selected.includes(item.id)}
                  onChange={() => toggle(item.id)}
                />
                <span>
                  <span className="block font-medium">{item.label}</span>
                  {item.subtitle && <span className="block text-xs text-muted">{item.subtitle}</span>}
                </span>
              </label>
            ))}
            {!filtered.length && (
              <p className="px-2 py-3 text-center text-muted">{emptyText}</p>
            )}
          </div>
          {selected.length > 0 && (
            <div className="mt-2 flex justify-end border-t border-line pt-2">
              <button
                type="button"
                className="text-xs font-medium text-primary hover:underline"
                onClick={() => setSelected([])}
              >
                Clear selection
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
