export function getNewAutoDeliveryReactionIds(
  updatedOrderIds: readonly string[],
  existingReactionOrderIds: readonly string[],
): string[] {
  const existing = new Set(existingReactionOrderIds)
  return [...new Set(updatedOrderIds)].filter((id) => !existing.has(id))
}

export function getFeedbackReminderProcessedIds(
  dueOrders: readonly { id: string; customer_profile_id: string | null }[],
  successfullyNotifiedOrderIds: readonly string[],
): string[] {
  const notified = new Set(successfullyNotifiedOrderIds)
  return [
    ...new Set(
      dueOrders
        .filter((order) => !order.customer_profile_id || notified.has(order.id))
        .map((order) => order.id),
    ),
  ]
}
