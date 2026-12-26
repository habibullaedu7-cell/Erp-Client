export async function   api(path, method = 'GET', body) {
  const res = await fetch('/api' + path, { method, body: body && JSON.stringify(body),
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${localStorage.token}` } });
  const data = await res.json().catch(() => ({}));
  if (res.status === 401 && path !== '/login') { localStorage.clear(); location.reload(); }
  if (!res.ok) throw new Error(data.message || 'Request failed');
  return data;
}
