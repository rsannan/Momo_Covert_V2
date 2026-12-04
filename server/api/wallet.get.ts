import { toWalletDto } from '../utils/dto'
import { requireAuth } from '../utils/session'
import { getWalletForSession } from '../utils/wallet'

export default defineEventHandler(async (event) => {
  const { session } = await requireAuth(event)
  const wallet = await getWalletForSession(session)
  return { wallet: toWalletDto(wallet) }
})
