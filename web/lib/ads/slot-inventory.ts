export type SlotInventoryResult<T> = { ok: true; data: T[] } | { ok: false }

type SlotInventoryQuery<Row> = {
  data: Row[] | null
  error: unknown | null
}

/** Keep a successfully empty inventory distinct from a failed inventory read. */
export function mapSlotInventory<Row, Value>(
  query: SlotInventoryQuery<Row>,
  map: (row: Row) => Value,
): SlotInventoryResult<Value> {
  if (query.error) return { ok: false }

  return {
    ok: true,
    data: (query.data ?? []).map(map),
  }
}
