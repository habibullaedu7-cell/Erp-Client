import { useState } from 'react';
import { api } from '../services/api';
export default function LoginPage({ onLogin }) {
  const [show, setShow] = useState(false), [busy, setBusy] = useState(false), [error, setError] = useState('');
  async function submit(e) {
    e.preventDefault(); setBusy(true); setError('');
    try { onLogin(await api('/login', 'POST', Object.fromEntries(new FormData(e.target)))); }
    catch (err) { setError(err.message); setBusy(false); }
  }
  return <div className="grid min-h-screen place-items-center bg-page p-4"><form onSubmit={submit} className="card w-full max-w-sm space-y-4 !p-8">
    <div className="font-semibold text-primary">ERP System</div><div><h1>Welcome back</h1><p className="text-muted">Sign in to your ERP workspace</p></div>
    <label className="block font-medium">Email<input name="email" type="email" required className="input mt-1" /></label>
    <label className="block font-medium">Password<input name="password" type={show ? 'text' : 'password'} required className="input mt-1" /></label>
    <label className="flex gap-2"><input type="checkbox" checked={show} onChange={() => setShow(!show)} />Show password</label>
    {error && <p role="alert" className="text-red-600">{error}</p>}
    <button className="btn w-full" disabled={busy}>{busy ? 'Signing in...' : 'Sign in'}</button></form></div>;
}
