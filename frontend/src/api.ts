// Typed client for the Spring Boot API. Auth is the session cookie (same origin).

export interface CurrentUser {
  id: number
  login: string
}

export interface Note {
  id: number // per-user note number (Note.idPerUser on the server)
  title: string
  content: string
  creationTime: string
  lastEditionTime: string | null
  position: number | null // place in the custom board order; null = never arranged
}

export interface UserDetails {
  id: number
  login: string
  mail: string
  firstName: string
  lastName: string
  creationTime: string
}

export interface Registration {
  login: string
  password: string
  confPassword: string
  mail: string
  firstName: string
  lastName: string
}

export class ApiError extends Error {
  status: number
  data: Record<string, unknown>

  constructor(status: number, data: Record<string, unknown>) {
    super(typeof data.message === 'string' ? data.message : `Request failed (${status})`)
    this.status = status
    this.data = data
  }

  get fieldErrors(): Record<string, string> {
    return (this.data.fieldErrors as Record<string, string>) ?? {}
  }
}

let onUnauthorized: (() => void) | null = null

/** Called when an authenticated request comes back 401 (e.g. the session expired). */
export function setUnauthorizedHandler(handler: (() => void) | null) {
  onUnauthorized = handler
}

async function request<T>(path: string, init: RequestInit = {}, { silent401 = false } = {}): Promise<T> {
  const headers = new Headers(init.headers)
  if (typeof init.body === 'string') headers.set('Content-Type', 'application/json')
  headers.set('Accept', 'application/json')

  const res = await fetch(path, { credentials: 'include', ...init, headers })
  const text = await res.text()
  let data: unknown = null
  if (text) {
    try {
      data = JSON.parse(text)
    } catch {
      data = { message: text }
    }
  }

  if (!res.ok) {
    if (res.status === 401 && !silent401) onUnauthorized?.()
    throw new ApiError(res.status, (data as Record<string, unknown>) ?? {})
  }
  return data as T
}

const json = (body: unknown) => JSON.stringify(body)

export const api = {
  // auth
  me: () => request<CurrentUser>('/api/auth/me', {}, { silent401: true }),
  login: (login: string, password: string) =>
    request<CurrentUser>(
      '/api/auth/login',
      { method: 'POST', body: new URLSearchParams({ login, password }) },
      { silent401: true },
    ),
  logout: () => request<void>('/api/auth/logout', { method: 'POST' }, { silent401: true }),
  register: (data: Registration) =>
    request<{ message: string }>('/api/auth/register', { method: 'POST', body: json(data) }),
  activate: (login: string, token: string) =>
    request('/api/auth/activate', { method: 'POST', body: json({ login, token }) }),
  resendActivation: (mail: string) =>
    request('/api/auth/resend-activation', { method: 'POST', body: json({ mail }) }),
  resetPassword: (mail: string) =>
    request('/api/auth/reset-password', { method: 'POST', body: json({ mail }) }),
  checkResetToken: (login: string, token: string) =>
    request(`/api/auth/new-password?${new URLSearchParams({ login, token })}`),
  setNewPassword: (login: string, token: string, password: string) =>
    request('/api/auth/new-password', { method: 'POST', body: json({ login, token, password }) }),
  confirmMail: (login: string, token: string) =>
    request('/api/auth/confirm-mail', { method: 'POST', body: json({ login, token }) }),

  // notes
  notes: () => request<Note[]>('/api/notes'),
  note: (id: number) => request<Note>(`/api/notes/${id}`),
  createNote: (title: string, content: string) =>
    request<Note>('/api/notes', { method: 'POST', body: json({ title, content }) }),
  updateNote: (id: number, title: string, content: string) =>
    request<Note>(`/api/notes/${id}`, { method: 'PUT', body: json({ title, content }) }),
  deleteNote: (id: number) => request<void>(`/api/notes/${id}`, { method: 'DELETE' }),
  reorderNotes: (ids: number[]) => request<void>('/api/notes/order', { method: 'PUT', body: json(ids) }),

  // user
  details: () => request<UserDetails>('/api/user'),
  changeMail: (mail: string) =>
    request<{ message: string }>('/api/user/mail', { method: 'POST', body: json({ mail }) }),
}

export function errorMessage(e: unknown): string {
  if (e instanceof Error) return e.message
  return 'Something went wrong'
}
