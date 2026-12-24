/**
 * Tracks overlapping asynchronous uploads and only clears the busy state
 * after the final operation settles.
 */
export class PendingTaskCounter {
  private activeTasks = 0

  get isPending(): boolean {
    return this.activeTasks > 0
  }

  async run<T>(
    task: () => Promise<T>,
    onPendingChange: (pending: boolean) => void,
  ): Promise<T> {
    this.activeTasks += 1
    onPendingChange(true)

    try {
      return await task()
    } finally {
      this.activeTasks = Math.max(0, this.activeTasks - 1)
      onPendingChange(this.isPending)
    }
  }
}
