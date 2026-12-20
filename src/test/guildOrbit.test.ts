import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { sendGuildOrbitLead } from '../lib/guildOrbit';

const form = {
  form: 'contact',
  fullName: 'Sample Contributor',
  email: 'person@example.invalid',
  category: 'Technical or research collaboration',
  message: 'Interested in closed-loop life support collaboration.',
  consent: true,
} as const;

describe('Enquiry API client', () => {
  const request = vi.fn<typeof fetch>();

  beforeEach(() => {
    request.mockReset();
    vi.stubGlobal('fetch', request);
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it('only posts to the same-origin endpoint and returns its receipt', async () => {
    request.mockResolvedValue(Response.json({ success: true, messageId: 'm1', taskId: 't1' }));
    const receipt = await sendGuildOrbitLead(form);
    expect(request).toHaveBeenCalledWith('/api/enquiry', expect.objectContaining({
      mode: 'same-origin', method: 'POST', redirect: 'error', body: JSON.stringify(form),
      headers: { 'Content-Type': 'application/json' },
    }));
    expect(receipt).toEqual({ success: true, messageId: 'm1', taskId: 't1' });
  });

  it('rejects network failures, missing server functions, API errors and static SPA fallbacks', async () => {
    request
      .mockRejectedValueOnce(new Error('offline'))
      .mockResolvedValueOnce(new Response(null, { status: 404 }))
      .mockResolvedValueOnce(Response.json({ success: false }))
      .mockResolvedValueOnce(new Response('<html>Homepage</html>'));
    for (let i = 0; i < 4; i++) expect((await sendGuildOrbitLead(form)).success).toBe(false);
  });

  it('aborts a stalled response body as well as the initial request', async () => {
    vi.useFakeTimers();
    const response = new Response();
    vi.spyOn(response, 'json').mockImplementation(() => new Promise(() => {}));
    request.mockResolvedValue(response);

    const receipt = sendGuildOrbitLead(form);
    await vi.advanceTimersByTimeAsync(8000);

    expect((await receipt).success).toBe(false);
    expect(request.mock.calls[0][1]?.signal?.aborted).toBe(true);
    expect(vi.getTimerCount()).toBe(0);
  });
});
