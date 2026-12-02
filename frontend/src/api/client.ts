const BASE_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:8000';
export function getToken(): string | null {
    return localStorage.getItem('token')
}
export function setToken(token: string): void {
    localStorage.setItem('token', token)
}
export function clearToken(): void {
    localStorage.removeItem('token')
}
export async function apiFetch<T>(
    path: string,
    options: RequestInit = {},
): Promise<T> {
    const token = getToken()
    const res = await fetch(`${BASE_URL}${path}`, {
        ...options,
        headers: {
            'Content-Type': 'application/json',
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
            ...options.headers,
        },
    });
  if (!res.ok) {
  const body = await res.json().catch(() => ({ detail: 'Request failed' }));
  const detail = body.detail;

  let message = 'Request failed';
  if (typeof detail === 'string') {
    message = detail;
  } else if (Array.isArray(detail)) {
    message = detail
      .map((d: any) => `${d.loc?.join('.')}: ${d.msg}`)
      .join(' | ');
  }

  throw new Error(message);
}
    if (res.status === 204) {
        return undefined as T;
    }
    return res.json() as T
}