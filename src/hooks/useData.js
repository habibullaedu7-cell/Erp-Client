import { useCallback, useEffect, useState } from 'react';
import { api } from '../services/api';
export const run = async (fn) => {
  try {
    await fn();
  } catch (error) {
    window.dispatchEvent(new CustomEvent('app:error', { detail: error.message || 'Something went wrong.' }));
  }
};
export function useData(path) {
  const [data, set] = useState(null);
  const load = useCallback(() => run(async () => set(await api(path))), [path]);
  useEffect(() => { load(); }, [load]);
  return [data, load];
}
