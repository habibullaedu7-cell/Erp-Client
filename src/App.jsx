import { useEffect, useState } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import AppLayout from './components/layout/AppLayout';
import LoginPage from './pages/LoginPage';
import AdminDashboardPage from './pages/AdminDashboardPage';
import EmployeeDashboardPage from './pages/EmployeeDashboardPage';
import TaskListPage from './pages/TaskListPage';
import TaskDetailsPage from './pages/TaskDetailsPage';
import TaskFormPage from './pages/TaskFormPage';
import EmployeeListPage from './pages/EmployeeListPage';
import EmployeeDetailsPage from './pages/EmployeeDetailsPage';
import EmployeeFormPage from './pages/EmployeeFormPage';
import HolidaysPage from './pages/HolidaysPage';
import ProfilePage from './pages/ProfilePage';
import RecurringPage from './pages/RecurringPage';
import Modal from './components/ui/Modal';
export default function App() {
  const [user, setUser] = useState(() => JSON.parse(localStorage.user || 'null'));
  const [error, setError] = useState('');
  const [toast, setToast] = useState(null);
  useEffect(() => {
    const showError = event => setError(event.detail);
    const showToast = event => {
      setToast(event.detail);
      window.clearTimeout(window.__taskToastTimer);
      window.__taskToastTimer = window.setTimeout(() => setToast(null), 3500);
    };
    window.addEventListener('app:error', showError);
    window.addEventListener('app:toast', showToast);
    return () => {
      window.removeEventListener('app:error', showError);
      window.removeEventListener('app:toast', showToast);
    };
  }, []);
  const logout = () => { localStorage.clear(); setUser(null); };
  const login = d => { localStorage.token = d.token; localStorage.user = JSON.stringify(d.user); setUser(d.user); };
  const admin = user?.role === 'Admin';
  return <div className="min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
    {toast && <div role="status" className={`fixed right-5 top-5 z-[100] rounded-lg px-4 py-3 text-white shadow-lg ${toast.type === 'error' ? 'bg-red-600' : 'bg-emerald-600'}`}>{toast.message}</div>}
    <Modal open={Boolean(error)} onClose={() => setError('')} title="Something went wrong" danger>
      <p>{error}</p>
    </Modal>
    <BrowserRouter>{!user ? <LoginPage onLogin={login} /> : <Routes>
      <Route element={<AppLayout user={user} logout={logout} />}>
        {admin ? <>
          <Route path="/admin" element={<AdminDashboardPage />} />
          <Route path="/admin/employees" element={<EmployeeListPage />} />
          <Route path="/admin/employees/new" element={<EmployeeFormPage />} />
          <Route path="/admin/employees/:id" element={<EmployeeDetailsPage />} />
          <Route path="/admin/employees/:id/edit" element={<EmployeeFormPage />} />
          <Route path="/admin/recurring" element={<RecurringPage />} />
          <Route path="/admin/holidays" element={<HolidaysPage />} />
          <Route path="/admin/tasks/new" element={<TaskFormPage />} />
          <Route path="/admin/tasks/:id/edit" element={<TaskFormPage />} />
        </> : <Route path="/dashboard" element={<EmployeeDashboardPage />} />}
        <Route path="/tasks" element={<TaskListPage user={user} />} />
        <Route path="/tasks/:id" element={<TaskDetailsPage user={user} />} />
        <Route path="/profile" element={<ProfilePage user={user} logout={logout} />} />
        <Route path="*" element={<Navigate to={admin ? '/admin' : '/dashboard'} replace />} />
      </Route></Routes>}</BrowserRouter></div>;
}
