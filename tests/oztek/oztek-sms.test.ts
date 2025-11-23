import { describe, expect, it, vi, beforeEach, afterEach } from 'vitest';
import { OztekSmsService } from '@/lib/otp/oztek-sms';

const envBackup = { ...process.env };

describe('OztekSmsService retries', () => {
  beforeEach(() => {
    process.env.OZTEK_USER_ID = '1';
    process.env.OZTEK_USERNAME = 'demo';
    process.env.OZTEK_PASSWORD = 'pass';
    process.env.OZTEK_ORIGIN = 'ORIGIN';
  });

  afterEach(() => {
    Object.assign(process.env, envBackup);
    vi.restoreAllMocks();
  });

  it('retries failed fetch calls before succeeding', async () => {
    const fetchMock = vi.spyOn(globalThis, 'fetch' as any).mockRejectedValueOnce(new Error('network')).mockResolvedValue({ text: async () => '1:AA:OK:1:0,001', ok: true } as Response);
    const service = new OztekSmsService({ singleUrl: 'http://unit-test' });
    const response = await service.sendSingleMessage('Hello', ['5510000000']);
    expect(response.success).toBe(true);
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });
});
