export function formatGhs(minor: number): string {
  const whole = Math.floor(minor / 100)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, ',')
  const cents = Math.abs(minor % 100)
    .toString()
    .padStart(2, '0')
  return `GHS ${whole}.${cents}`
}

export function formatAmountInput(value: string): number {
  const cleaned = value.replace(/[^0-9.]/g, '')
  if (!cleaned) return 0
  const [whole = '0', frac = ''] = cleaned.split('.')
  const cents = (frac + '00').slice(0, 2)
  return Number.parseInt(whole || '0', 10) * 100 + Number.parseInt(cents || '0', 10)
}

export function prettyPhone(value: string): string {
  const digits = value.replace(/\D/g, '')
  if (digits.length === 10) {
    return `${digits.slice(0, 3)} ${digits.slice(3, 6)} ${digits.slice(6)}`
  }
  return value
}
