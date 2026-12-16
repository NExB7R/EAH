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


export type CountQueryResultLike<T> = QueryResultLike<T> & {
  count: number | null
}

export function requireSuccessfulCountQuery<T>(
  result: CountQueryResultLike<T>,
  message: string,
): { data: T; count: number | null } {
  if (result.error !== null && result.error !== undefined) {
    throw new Error(message)
  }

  return { data: result.data, count: result.count }
}
