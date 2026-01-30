export function unwrapJoined<T>(value: T | T[] | null | undefined): T | undefined {
  if (value === null || value === undefined) return undefined
  return Array.isArray(value) ? (value[0] as T | undefined) : (value as T)
}

export default unwrapJoined
