export function apiStatus(error: unknown): string {
  if (!error || typeof error !== 'object') return ''
  const value = error as {
    statusMessage?: string
    message?: string
    data?: { statusMessage?: string; message?: string }
  }
  return value.data?.statusMessage || value.statusMessage || value.data?.message || ''
}
