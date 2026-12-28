import { useCallback, useEffect, useState } from 'react';
import { api } from '../services/api';
export const run = async (fn, successMessage = 'Action completed successfully.') => {
  try {
    await fn();
    window.dispatchEvent(new CustomEvent('app:toast', { detail: { type: 'success', message: successMessage } }));
  } catch (error) {
    window.dispatchEvent(new CustomEvent('app:toast', { detail: { type: 'error', message: error.message || 'Action failed.' } }));
  }
};
export function useData(path) {
  const [data, set] = useState(null);
  const load = useCallback(async () => {
    try { set(await api(path)); }
    catch (error) { window.dispatchEvent(new CustomEvent('app:toast', { detail: { type: 'error', message: error.message || 'Failed to load data.' } })); }
  }, [path]);
  useEffect(() => { load(); }, [load]);
  return [data, load];
}
