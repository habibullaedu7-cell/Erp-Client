import { Link } from 'react-router-dom';
import { Menu } from 'lucide-react';

export default function Navbar({ user, logout, toggle }) {
  const date = new Date().toLocaleDateString('en-GB', { timeZone: 'Asia/Dhaka', weekday: 'short', day: '2-digit', month: 'short', year: 'numeric' });
  return <header className="sticky top-0 z-10 flex h-17 items-center gap-3 border-b border-line bg-white px-4">
    <button onClick={toggle} aria-label="Toggle sidebar"><Menu /></button>
    <span className="text-muted">{date}</span>
    <div className="ml-auto flex items-center gap-3">
      <Link to="/profile" className="font-medium">{user.name}</Link>
      <button onClick={logout} className="btn-outline">Log out</button>
    </div>
  </header>;
}
