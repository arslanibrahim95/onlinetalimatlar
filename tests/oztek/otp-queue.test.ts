import { describe, expect, it, vi } from 'vitest';
import { InMemoryQueueAdapter } from '@/lib/otp/otp-queue';

const sender = vi.fn(async () => {});

describe('InMemoryQueueAdapter', () => {
  it('respects rate limit', async () => {
    vi.useFakeTimers();
    sender.mockClear();
    const adapter = new InMemoryQueueAdapter({ concurrency: 5, rateLimit: 2, sender });

    const jobs = [
      adapter.enqueue({ message: 'a', numbers: ['5510000000'] }),
      adapter.enqueue({ message: 'b', numbers: ['5510000000'] }),
      adapter.enqueue({ message: 'c', numbers: ['5510000000'] }),
    ];

    await vi.runOnlyPendingTimersAsync();
    expect(sender).toHaveBeenCalledTimes(2);
    vi.advanceTimersByTime(1000);
    await vi.runOnlyPendingTimersAsync();
    expect(sender).toHaveBeenCalledTimes(3);

    await Promise.all(jobs);
    vi.useRealTimers();
  });
});
