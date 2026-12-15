// Reuse a UUID only for an unresolved submission of the same serialized move.
// A later intentional repeat, even with identical content, gets a new ID.
export function requestKeys() {
  const pending = new Map<string, string>()
  return {
    start(body: string) {
      const key = pending.get(body) ?? crypto.randomUUID()
      pending.set(body, key)
      return {
        key,
        finish() {
          if (pending.get(body) === key) pending.delete(body)
        },
      }
    },
  }
}
