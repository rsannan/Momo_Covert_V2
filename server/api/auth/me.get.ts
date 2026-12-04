import { toUserDto, toWalletDto } from '../../utils/dto'
import { requireAuth } from '../../utils/session'
import { getWalletForSession } from '../../utils/wallet'

export default defineEventHandler(async (event) => {
  const { session, user } = await requireAuth(event)
  const wallet = await getWalletForSession(session)
  return {
    user: toUserDto(user),
    wallet: toWalletDto(wallet),
  }
})
