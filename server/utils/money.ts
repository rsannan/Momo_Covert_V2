import { randomBytes } from 'node:crypto'

export function normalizeMsisdn(input: string): string {
  const digits = input.replace(/[^\d]/g, '')
  if (digits.startsWith('233') && digits.length === 12) return `0${digits.slice(3)}`
  return digits
}

export function newReference(): string {
  const stamp = Date.now().toString(36).toUpperCase()
  const suffix = randomBytes(3).toString('hex').toUpperCase()
  return `MM${stamp}${suffix}`
}

export function formatGhs(minor: number): string {
  const whole = Math.floor(minor / 100)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, ',')
  const cents = Math.abs(minor % 100)
    .toString()
    .padStart(2, '0')
  return `GHS ${whole}.${cents}`
}

export function parseAmountToMinor(value: string): number {
  const cleaned = value.replace(/[^0-9.]/g, '')
  if (!cleaned) return 0
  const [whole = '0', frac = ''] = cleaned.split('.')
  const cents = (frac + '00').slice(0, 2)
  return Number.parseInt(whole, 10) * 100 + Number.parseInt(cents, 10)
}
