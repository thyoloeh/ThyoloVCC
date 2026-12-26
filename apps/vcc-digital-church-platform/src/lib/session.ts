const KEY = 'vcc-admin-token';
export const getToken = () => (typeof window === 'undefined' ? '' : localStorage.getItem(KEY) ?? '');
export const setToken = (t: string) => localStorage.setItem(KEY, t);
export const clearToken = () => localStorage.removeItem(KEY);
