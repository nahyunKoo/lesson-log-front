import { describe, expect, it, vi } from 'vitest'

import { createSaveQueue } from './saveQueue'

describe('createSaveQueue', () => {
  it('같은 학생을 이어서 고치면 마지막 내용만 저장한다', async () => {
    const queue = createSaveQueue()
    const first = vi.fn(() => Promise.resolve())
    const second = vi.fn(() => Promise.resolve())
    queue.add('a', first)
    queue.add('a', second)

    await queue.flush()

    expect(first).not.toHaveBeenCalled()
    expect(second).toHaveBeenCalledOnce()
  })

  it('저장에 실패한 내용은 다시 시도할 수 있게 남긴다', async () => {
    const queue = createSaveQueue()
    const save = vi.fn(() => Promise.resolve()).mockRejectedValueOnce(new Error('offline'))
    queue.add('a', save)

    await expect(queue.flush()).rejects.toThrow('offline')
    expect(queue.getHasFailed()).toBe(true)

    await queue.flush()
    expect(save).toHaveBeenCalledTimes(2)
    expect(queue.getHasFailed()).toBe(false)
  })

  it('실패하는 사이에 새로 쓴 내용을 예전 내용으로 덮지 않는다', async () => {
    const queue = createSaveQueue()
    const newer = vi.fn(() => Promise.resolve())
    const older = vi.fn(() => {
      queue.add('a', newer)
      return Promise.reject(new Error('offline'))
    })
    queue.add('a', older)

    await expect(queue.flush()).rejects.toThrow('offline')
    await queue.flush()

    expect(older).toHaveBeenCalledOnce()
    expect(newer).toHaveBeenCalledOnce()
  })
})
