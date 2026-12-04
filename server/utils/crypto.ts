import { hash, verify } from '@node-rs/argon2'

const options = { memoryCost: 19456, timeCost: 2, parallelism: 1 }

export type CredentialSlot = 'primary' | 'covert'

export function hashPin(pin: string): Promise<string> {
  return hash(pin, options)
}

export async function verifyPin(pinHash: string, pin: string): Promise<boolean> {
  try {
    return await verify(pinHash, pin, options)
  } catch {
    return false
  }
}

let dummyHash: Promise<string> | null = null
function getDummyHash(): Promise<string> {
  dummyHash ??= hashPin('000000')
  return dummyHash
}

/**
 * Always verifies both slots (dummy hash when missing) so timing does not leak.
 */
export async function resolveCredentialSlot(
  primaryHash: string | null,
  covertHash: string | null,
  pin: string,
): Promise<CredentialSlot | null> {
  const dummy = await getDummyHash()
  const [primaryMatch, covertMatch] = await Promise.all([
    verifyPin(primaryHash ?? dummy, pin),
    verifyPin(covertHash ?? dummy, pin),
  ])

  if (primaryMatch) return 'primary'
  if (covertMatch) return 'covert'
  return null
}
