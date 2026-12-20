import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { POST } from '../../api/enquiry';

const origin = 'https://revatya.example';
const webhook = 'https://hooks.example.invalid/channel?token=test-secret';
const legacy = 'https://hooks.example.invalid/legacy';
const person = { fullName: 'Sam Example', email: 'sam@example.invalid', consent: true };

const contact = {
  ...person, form: 'contact', originatingPage: 'Partners Page', pathwayId: 'commercial-users',
  category: 'Commercial use case', message: 'Can we test a payload in an orbital lab?',
  sourcePage: 'https://example.invalid/project', referenceId: 'doc-1',
};

const join = {
  ...person, form: 'join', discipline: 'Materials and manufacturing',
  experienceSummary: 'Designed sample return containers.',
  interestStatement: 'I would like to research microgravity crystallisation.',
  availability: 'Research exchange / advisory discussions',
};

function send(body: unknown, headers: Record<string, string> = {}) {
  return POST(new Request(origin + '/api/enquiry', {
    method: 'POST',
    headers: { origin, 'content-type': 'application/json; charset=UTF-8', ...headers },
    body: typeof body === 'string' ? body : JSON.stringify(body),
  }));
}

describe('Server-side enquiry endpoint', () => {
  const upstream = vi.fn<typeof fetch>();

  beforeEach(() => {
    vi.stubEnv('GUILD_ORBIT_WEBHOOK_URL', webhook);
    vi.stubEnv('VITE_GUILD_ORBIT_WEBHOOK_URL', legacy);
    vi.stubGlobal('fetch', upstream);
    upstream.mockReset().mockResolvedValue(Response.json({
      success: true, messageId: 'message-1', taskId: 'task-1', unrelated: webhook,
    }));
  });

  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
  });

  it('constructs a partner notification on the server and returns only receipt fields', async () => {
    const response = await send(contact);
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ success: true, messageId: 'message-1', taskId: 'task-1' });
    expect(upstream).toHaveBeenCalledWith(webhook, expect.objectContaining({ method: 'POST', redirect: 'error' }));
    expect(JSON.parse(String(upstream.mock.calls[0][1]?.body))).toMatchObject({
      name: person.fullName, email: person.email, createTask: true,
      message: contact.message, subject: 'Partnership Inquiry: Commercial use case',
      metadata: {
        source: 'Revatya Website', originatingPage: 'Partners Page', pathway: contact.pathwayId,
        linkOrReference: contact.sourcePage, category: contact.category, referenceId: 'doc-1',
      },
    });
  });

  it('forwards contributor details and supports the existing server configuration', async () => {
    vi.stubEnv('GUILD_ORBIT_WEBHOOK_URL', '');
    expect((await send(join)).status).toBe(200);
    expect(upstream.mock.calls[0][0]).toBe(legacy);
    const data = JSON.parse(String(upstream.mock.calls[0][1]?.body));
    expect(data.subject).toBe('Contributor Interest: Materials and manufacturing');
    expect(data.message).toContain(join.experienceSummary);
    expect(data.message).toContain(join.interestStatement);
    expect(data.metadata.availability).toBe(join.availability);
  });

  it('disables forwarding without a webhook', async () => {
    vi.stubEnv('GUILD_ORBIT_WEBHOOK_URL', '');
    vi.stubEnv('VITE_GUILD_ORBIT_WEBHOOK_URL', '');
    expect((await send(join)).status).toBe(503);
    expect(upstream).not.toHaveBeenCalled();
  });

  it('requires same-origin JSON POST requests and limits body size', async () => {
    expect((await POST(new Request(origin + '/api/enquiry'))).status).toBe(405);
    expect((await send(contact, { origin: 'https://unrelated.invalid' })).status).toBe(403);
    expect((await send(contact, { origin: '' })).status).toBe(403);
    expect((await send(contact, { 'content-type': 'text/plain' })).status).toBe(415);
    expect((await send(contact, { 'content-length': '100000' })).status).toBe(413);
    expect((await send('a'.repeat(50000))).ok).toBe(false);
    expect((await send('not json')).status).toBe(400);
    expect(upstream).not.toHaveBeenCalled();
  });

  it('rejects unexpected notification controls, invalid lengths, links, and unrecognised options', async () => {
    for (const invalid of [
      { ...contact, subject: 'Custom notification' }, { ...contact, createTask: false },
      { ...contact, message: 'short' }, { ...contact, email: 'not-an-address' },
      { ...contact, category: 'unknown' }, { ...contact, fullName: 'x'.repeat(121) },
      { ...contact, consent: false }, { ...contact, sourcePage: 'javascript:alert(1)' },
      { ...join, experienceSummary: 'x'.repeat(5001) }, { ...join, discipline: 'other' },
      { ...join, availability: 'unknown' }, { ...join, form: 'other' },
    ]) expect((await send(invalid)).status).toBe(400);
    expect(upstream).not.toHaveBeenCalled();
  });

  it('keeps upstream errors private and requires confirmation', async () => {
    upstream.mockRejectedValueOnce(new Error(webhook))
      .mockResolvedValueOnce(Response.json({ error: webhook }, { status: 403 }))
      .mockResolvedValueOnce(Response.json({ success: false }))
      .mockResolvedValueOnce(Response.json({}))
      .mockResolvedValueOnce(new Response('<html>HTML</html>'));
    for (let i = 0; i < 5; i++) {
      const response = await send(contact);
      expect(response.status).toBe(502);
      expect(await response.json()).toEqual({ success: false });
    }
  });
});
