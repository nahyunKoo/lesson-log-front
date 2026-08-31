// crypto.randomUUID() requires a secure context (https or localhost), so it
// throws when the dev server is opened over LAN http (e.g. from a phone).
// crypto.getRandomValues() has no such restriction and works everywhere.
//
// The bytes are laid out as an RFC 4122 v4 UUID (version/variant bits set,
// dash-separated) so the result is a real UUID string — safe to store in a
// database's native uuid column or validate against a `format: uuid` schema
// later, not just an opaque hex blob.
export function generateId(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(16))
  bytes[6] = (bytes[6] & 0x0f) | 0x40
  bytes[8] = (bytes[8] & 0x3f) | 0x80

  const hex = Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0'))
  return [
    hex.slice(0, 4).join(''),
    hex.slice(4, 6).join(''),
    hex.slice(6, 8).join(''),
    hex.slice(8, 10).join(''),
    hex.slice(10, 16).join(''),
  ].join('-')
}
