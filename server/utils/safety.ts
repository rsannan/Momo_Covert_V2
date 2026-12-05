export const SAFETY_PLANS = ['1', '3', '12'] as const
export type SafetyPlan = (typeof SAFETY_PLANS)[number]

export const COVERT_DISPLAY_KINDS = ['flat', 'percent'] as const
export type CovertDisplayKind = (typeof COVERT_DISPLAY_KINDS)[number]

const TRIVIAL_PINS = new Set(['0000', '1111', '2222', '1234', '4321', '9999', '1212'])

export type SafetyPinProblem = 'safety_pin_too_weak' | 'safety_pin_must_differ' | null

export function checkSafetyPin(currentPin: string, safetyPin: string): SafetyPinProblem {
  if (safetyPin === currentPin) return 'safety_pin_must_differ'
  if (TRIVIAL_PINS.has(safetyPin)) return 'safety_pin_too_weak'
  return null
}

export function computeCovertBudget(
  realBalanceMinor: number,
  kind: CovertDisplayKind,
  value: number,
): number {
  const real = Math.max(0, Math.floor(realBalanceMinor))
  if (real === 0) return 0

  if (kind === 'flat') {
    return Math.min(real, Math.max(0, Math.floor(value)))
  }

  const percent = Math.min(100, Math.max(0, value))
  return Math.min(real, Math.floor((real * percent) / 100))
}

export function validateDisplayConfig(
  kind: CovertDisplayKind,
  value: number,
  realBalanceMinor: number,
): string | null {
  if (!Number.isFinite(value) || value <= 0) return 'invalid_request'
  if (kind === 'flat' && !Number.isInteger(value)) return 'invalid_request'
  if (kind === 'percent' && value > 100) return 'invalid_request'
  const budget = computeCovertBudget(realBalanceMinor, kind, value)
  if (budget <= 0 || budget > realBalanceMinor) return 'invalid_request'
  return null
}
