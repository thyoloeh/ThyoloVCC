const KEY = 'vcc-admin-token';
export const getToken = () => (typeof window === 'undefined' ? '' : localStorage.getItem(KEY) ?? '');
export const setToken = (t: string) => localStorage.setItem(KEY, t);
export const clearToken = () => localStorage.removeItem(KEY);

const MKEY = 'vcc-member-token';
export const getMemberToken = () => (typeof window === 'undefined' ? '' : localStorage.getItem(MKEY) ?? '');
export const setMemberToken = (t: string) => localStorage.setItem(MKEY, t);
export const clearMemberToken = () => localStorage.removeItem(MKEY);
