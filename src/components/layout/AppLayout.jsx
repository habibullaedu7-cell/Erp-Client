import { useState } from 'react';
import { NavLink, Outlet } from 'react-router-dom';
import { BarChart3, Building2, CalendarCheck2, CalendarDays, ClipboardList, History, ListChecks, PlusSquare, UserCircle, Users } from 'lucide-react';
import Navbar from './Navbar';
export default function AppLayout({ user, logout }) {
  const [collapsed, setCollapsed] = useState(false), [open, setOpen] = useState(false);
  const links = user.role === 'admin'
    ? [['/admin/reports', 'Reports', BarChart3], ['/admin/employees', 'Employees', Users], ['/admin/templates', 'Templates', ClipboardList], ['/admin/assign', 'Assign', PlusSquare], ['/admin/assignments', 'Assignments', CalendarCheck2], ['/admin/holidays', 'Holidays', CalendarDays], ['/profile', 'Profile', UserCircle]]
    : [['/today', 'Today', ListChecks], ['/history', 'History', History], ['/profile', 'Profile', UserCircle]];
  const toggle = () => innerWidth < 1024 ? setOpen(!open) : setCollapsed(!collapsed);
  const slim = collapsed && !open;
  return <div>
    {open && <div className="fixed inset-0 z-20 bg-black/30 lg:hidden" onClick={() => setOpen(false)} />}
    <aside className={`fixed inset-y-0 left-0 z-30 w-62.5 border-r border-line bg-white p-3 transition-all lg:translate-x-0 ${open ? '' : '-translate-x-full'} ${slim ? 'lg:w-18' : ''}`}>
      <div className="mb-6 flex h-11 items-center gap-3 px-2 text-lg font-semibold"><Building2 className="shrink-0 text-primary" />{!slim && 'Task Manager'}</div>
      <nav className="space-y-1">{links.map(([to, text, Icon]) => <NavLink key={to} to={to} end title={text} onClick={() => setOpen(false)}
        className={({ isActive }) => `flex h-11 items-center gap-3 rounded-lg border-l-3 px-3 font-medium ${isActive ? 'border-primary bg-soft text-primary' : 'border-transparent hover:bg-page'}`}>
        <Icon size={19} strokeWidth={1.5} className="shrink-0" />{!slim && text}</NavLink>)}</nav></aside>
    <div className={`transition-all ${collapsed ? 'lg:pl-18' : 'lg:pl-62.5'}`}>
      <Navbar user={user} logout={logout} toggle={toggle} />
      <main className="space-y-5 p-4 sm:p-6"><Outlet /></main></div>
  </div>;
}
