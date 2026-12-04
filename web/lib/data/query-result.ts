export type QueryResultLike<T> = {
  data: T
  error: unknown | null
}

export function requireSuccessfulQuery<T>(
  result: QueryResultLike<T>,
  message: string,
): T {
  if (result.error !== null && result.error !== undefined) {
    throw new Error(message)
  }

  return result.data
}
