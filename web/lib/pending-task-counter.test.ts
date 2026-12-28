import { describe, expect, it, vi } from 'vitest'
import { PendingTaskCounter } from './pending-task-counter'

function deferred<T>() {
  let resolve!: (value: T | PromiseLike<T>) => void
  let reject!: (reason?: unknown) => void
  const promise = new Promise<T>((res, rej) => {
    resolve = res
    reject = rej
  })
  return { promise, resolve, reject }
}

describe('PendingTaskCounter', () => {
  it('stays pending until every overlapping upload has settled', async () => {
    const counter = new PendingTaskCounter()
    const first = deferred<string>()
    const second = deferred<string>()
    const changes: boolean[] = []
    const onPendingChange = vi.fn((pending: boolean) => changes.push(pending))

    const firstRun = counter.run(() => first.promise, onPendingChange)
    const secondRun = counter.run(() => second.promise, onPendingChange)

    expect(counter.isPending).toBe(true)
    expect(changes).toEqual([true, true])

    first.resolve('first')
    await expect(firstRun).resolves.toBe('first')

    expect(counter.isPending).toBe(true)
    expect(changes).toEqual([true, true, true])

    second.resolve('second')
    await expect(secondRun).resolves.toBe('second')

    expect(counter.isPending).toBe(false)
    expect(changes).toEqual([true, true, true, false])
  })

  it('keeps another task busy when one overlapping task rejects', async () => {
    const counter = new PendingTaskCounter()
    const failing = deferred<string>()
    const remaining = deferred<string>()
    const changes: boolean[] = []

    const failedRun = counter.run(() => failing.promise, (pending) => changes.push(pending))
    const remainingRun = counter.run(() => remaining.promise, (pending) => changes.push(pending))

    failing.reject(new Error('upload failed'))
    await expect(failedRun).rejects.toThrow('upload failed')

    expect(counter.isPending).toBe(true)
    expect(changes).toEqual([true, true, true])

    remaining.resolve('uploaded')
    await expect(remainingRun).resolves.toBe('uploaded')

    expect(counter.isPending).toBe(false)
    expect(changes).toEqual([true, true, true, false])
  })
})
