/**
 * Proof that this browser was a certain guest, for bringing that guest's practice
 * into the account it later signs in to. The guest's own session cannot do it:
 * signing in replaces it, and confirming an email can take longer than it lasts.
 *
 * Signed with a key only the server has, so a guest's id is not enough.
 */
const DAYS = 30
const enc = new TextEncoder()
const hex = (b: ArrayBuffer) => [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('')

async function sign(secret: string, body: string): Promise<string> {
  const key = await crypto.subtle.importKey('raw', enc.encode(`guest-ticket:${secret}`), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign'])
  return hex(await crypto.subtle.sign('HMAC', key, enc.encode(body)))
}

export async function makeTicket(secret: string, guest: string, now = Date.now()): Promise<string> {
  const body = `${guest}.${now + DAYS * 86_400_000}`
  return `${body}.${await sign(secret, body)}`
}

/** The guest's id, or null if it was not made here or is too old. */
export async function readTicket(secret: string, ticket: unknown, now = Date.now()): Promise<string | null> {
  if (typeof ticket !== 'string' || ticket.length > 300) return null
  const [guest, until, mark, ...rest] = ticket.split('.')
  if (!guest || !until || !mark || rest.length) return null
  const want = await sign(secret, `${guest}.${until}`)
  if (want.length !== mark.length) return null
  let off = 0
  for (let i = 0; i < want.length; i++) off |= want.charCodeAt(i) ^ mark.charCodeAt(i)
  return off === 0 && Number(until) > now ? guest : null
}
