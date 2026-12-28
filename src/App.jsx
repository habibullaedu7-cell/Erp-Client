import { useEffect, useState } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import AppLayout from './components/layout/AppLayout';
import LoginPage from './pages/LoginPage';
import ReportsPage from './pages/ReportsPage';
import TodayPage from './pages/TodayPage';
import HistoryPage from './pages/HistoryPage';
import AssignPage from './pages/AssignPage';
import AssignmentsPage from './pages/AssignmentsPage';
import HolidaysPage from './pages/HolidaysPage';
import HolidayFormPage from './pages/HolidayFormPage';
import EmployeesPage from './pages/EmployeesPage';
import EmployeeCreatePage from './pages/EmployeeCreatePage';
import TaskTemplatesPage from './pages/TaskTemplatesPage';
import TemplateFormPage from './pages/TemplateFormPage';
import ProfilePage from './pages/ProfilePage';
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
  const admin = user?.role === 'admin';
  return <div className="min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
    {toast && <div role="status" className={`fixed right-5 top-5 z-[100] rounded-lg px-4 py-3 text-white shadow-lg ${toast.type === 'error' ? 'bg-red-600' : 'bg-emerald-600'}`}>{toast.message}</div>}
    <Modal open={Boolean(error)} onClose={() => setError('')} title="Something went wrong" danger>
      <p>{error}</p>
    </Modal>
    <BrowserRouter>{!user ? <LoginPage onLogin={login} /> : <Routes>
      <Route element={<AppLayout user={user} logout={logout} />}>
        {admin ? <>
          <Route path="/admin/reports" element={<ReportsPage />} />
          <Route path="/admin/employees" element={<EmployeesPage />} />
          <Route path="/admin/employees/new" element={<EmployeeCreatePage />} />
          <Route path="/admin/templates" element={<TaskTemplatesPage />} />
          <Route path="/admin/templates/new" element={<TemplateFormPage />} />
          <Route path="/admin/assign" element={<AssignPage />} />
          <Route path="/admin/assignments" element={<AssignmentsPage />} />
          <Route path="/admin/holidays" element={<HolidaysPage />} />
          <Route path="/admin/holidays/new" element={<HolidayFormPage />} />
        </> : <>
          <Route path="/today" element={<TodayPage />} />
          <Route path="/history" element={<HistoryPage />} />
        </>}
        <Route path="/profile" element={<ProfilePage user={user} logout={logout} />} />
        <Route path="*" element={<Navigate to={admin ? '/admin/reports' : '/today'} replace />} />
      </Route></Routes>}</BrowserRouter></div>;
}
