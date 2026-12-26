import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Menu, Search } from 'lucide-react';
import { api } from '../../services/api';
export default function Navbar({ user, logout, links, toggle }) {
  const [q, setQ] = useState(''), [items, setItems] = useState([]), box = useRef();
  async function load() {
    const [tasks, users] = await Promise.all([api('/tasks'), user.role === 'Admin' ? api('/users') : []]).catch(() => [[], []]);
    setItems([...links.map(l => [l[0], l[1]]), ...tasks.map(t => [`/tasks/${t._id}`, t.title]),
      ...users.filter(u => u.role === 'Employee').map(u => [`/admin/employees/${u._id}`, `${u.employeeId} ${u.name}`])]);
  }
  useEffect(() => {
    const key = e => { if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); box.current.focus(); } };
    addEventListener('keydown', key); return () => removeEventListener('keydown', key);
  }, []);
  const found = q ? items.filter(i => i[1].toLowerCase().includes(q.toLowerCase())).slice(0, 8) : [];
  return <header className="sticky top-0 z-10 flex h-17 items-center gap-3 border-b border-line bg-white px-4">
    <button onClick={toggle} aria-label="Toggle sidebar"><Menu /></button>
    <div className="relative max-w-md flex-1"><Search size={16} className="absolute top-3.5 left-3 text-muted" />
      <input ref={box} className="input !pl-9" placeholder="Search (Ctrl K)" value={q} onFocus={load} onChange={e => setQ(e.target.value)} />
      {q && <div className="card absolute inset-x-0 top-12">{found.length ? found.map(([to, text]) => <Link key={to} to={to} onClick={() => setQ('')} className="block rounded-lg p-2 hover:bg-soft">{text}</Link>) : 'No results'}</div>}</div>
    <details className="relative ml-auto"><summary className="flex cursor-pointer list-none items-center gap-2">
      <span className="grid size-9 place-items-center rounded-full bg-primary font-semibold text-white">{user.name[0]}</span>
      <span className="hidden sm:block"><b className="block font-medium">{user.name}</b><span className="text-xs text-muted">{user.role}</span></span></summary>
      <div className="card absolute right-0 mt-2 w-44 space-y-1"><Link to="/profile" className="block p-2">My profile</Link><button onClick={logout} className="p-2">Log out</button></div></details>
  </header>;
}
