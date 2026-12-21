import { env } from 'cloudflare:workers'
import { getChatGPTUser } from '../../chatgpt-auth'
import { atender } from '../../../servicio/estado.mjs'
export const dynamic = 'force-dynamic'
async function resolver(request: Request) {
  const user = await getChatGPTUser()
  return atender(request, env.DB, user?.userId)
}
export const GET = resolver
export const PUT = resolver
