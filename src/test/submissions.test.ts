import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { submitContactInquiry, submitJoinInterest } from '../lib/submissions';

const firestore = vi.hoisted(() => ({
  getFirestoreClient: vi.fn(() => 'mock-db'),
  collection: vi.fn((_db, name) => name),
  doc: vi.fn((collection) => ({ collection, id: 'doc-1' })),
  serverTimestamp: vi.fn(() => 'server-timestamp'),
  setDoc: vi.fn<(ref: unknown, fields: Record<string, unknown>) => Promise<void>>(),
}));
vi.mock('../lib/firebase', () => ({ getFirestoreClient: firestore.getFirestoreClient }));
vi.mock('firebase/firestore', () => firestore);

const contact = {
  fullName: ' Sam Example ',
  email: ' sam@example.invalid ',
  category: 'Commercial use case',
  organisation: ' Example site ',
  message: ' Can we test a payload in an orbital lab? ',
  role: ' ',
  sourcePage: 'https://example.invalid/project',
  originatingPage: 'Partners Page',
  pathwayId: 'commercial-users',
  consent: true,
};

const contributor = {
  fullName: 'Sam Example',
  email: 'sam@example.invalid',
  discipline: 'Materials and manufacturing',
  experienceSummary: 'Designed sample return containers.',
  interestStatement: 'I would like to research microgravity crystallisation.',
  availability: 'Research exchange / advisory discussions',
  location: '   ',
  portfolioUrl: 'https://example.invalid/work',
  consent: true,
};

describe('Enquiry delivery', () => {
  const request = vi.fn<typeof fetch>();
  const formPayload = () => JSON.parse(String(request.mock.calls[0][1]?.body));

  beforeEach(() => {
    vi.clearAllMocks();
    vi.stubEnv('VITE_FIREBASE_API_KEY', 'mock-firebase-key');
    vi.stubGlobal('fetch', request);
    request.mockReset().mockResolvedValue(Response.json({ success: true, messageId: 'msg-1' }));
    firestore.setDoc.mockReset().mockResolvedValue(undefined);
    vi.spyOn(Storage.prototype, 'setItem');
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
  });

  it('writes only allowed contact fields and keeps routing details in the notification', async () => {
    const result = await submitContactInquiry(contact);
    expect(firestore.setDoc).toHaveBeenCalledWith({ collection: 'contact_inquiries', id: 'doc-1' }, {
      fullName: 'Sam Example',
      email: 'sam@example.invalid',
      category: contact.category,
      organisation: 'Example site',
      message: contact.message.trim(),
      sourcePage: contact.sourcePage,
      consent: true,
      createdAt: 'server-timestamp',
    });
    expect(formPayload()).toMatchObject({
      form: 'contact', category: contact.category, consent: true,
      originatingPage: 'Partners Page', pathwayId: 'commercial-users',
      sourcePage: contact.sourcePage, referenceId: 'doc-1',
    });
    expect(result).toMatchObject({ ok: true, storageMode: 'firestore', guildOrbitSuccess: true });
  });

  it('keeps the required contributor fields and forwards the research statement and experience', async () => {
    const result = await submitJoinInterest(contributor);
    const { location: _blankLocation, ...expected } = contributor;
    expect(firestore.setDoc).toHaveBeenCalledWith(
      { collection: 'join_interest', id: 'doc-1' },
      { ...expected, createdAt: 'server-timestamp' },
    );
    expect(formPayload()).toMatchObject({ ...expected, form: 'join', referenceId: 'doc-1' });
    expect(result.ok).toBe(true);
  });

  it('requires consent before either destination receives personal details', async () => {
    const result = await submitContactInquiry({ ...contact, consent: false });
    expect(result.ok).toBe(false);
    expect(firestore.setDoc).not.toHaveBeenCalled();
    expect(request).not.toHaveBeenCalled();
  });

  it('accepts a confirmed webhook without Firebase configuration', async () => {
    vi.stubEnv('VITE_FIREBASE_API_KEY', '');
    const result = await submitContactInquiry(contact);
    expect(firestore.getFirestoreClient).not.toHaveBeenCalled();
    expect(result).toMatchObject({ ok: true, storageMode: 'guild-orbit', referenceId: 'msg-1' });
    expect(Storage.prototype.setItem).not.toHaveBeenCalled();
  });

  it('accepts a confirmed Firestore write even when the webhook fails', async () => {
    request.mockRejectedValue(new Error('Offline'));
    const result = await submitJoinInterest(contributor);
    expect(result).toMatchObject({
      ok: true, storageMode: 'firestore', referenceId: 'doc-1', guildOrbitSuccess: false,
    });
  });

  it('reports failure without writing personal data to browser storage', async () => {
    firestore.setDoc.mockRejectedValue(new Error('Permission denied'));
    request.mockRejectedValue(new Error('Offline'));
    const result = await submitContactInquiry(contact);
    expect(result).toMatchObject({ ok: false, storageMode: 'none', guildOrbitSuccess: false });
    expect(result.referenceId).toBeUndefined();
    expect(Storage.prototype.setItem).not.toHaveBeenCalled();
  });

  it('bounds an offline Firestore wait and sends the webhook without waiting for Firestore', async () => {
    vi.useFakeTimers();
    firestore.setDoc.mockReturnValue(new Promise(() => {}));
    const result = submitJoinInterest(contributor);
    expect(request).toHaveBeenCalledOnce();
    await vi.advanceTimersByTimeAsync(8000);
    expect(await result).toMatchObject({ ok: true, storageMode: 'guild-orbit' });
    expect(vi.getTimerCount()).toBe(0);
  });

  it('never treats a queued Firestore write as delivery', async () => {
    vi.useFakeTimers();
    request.mockResolvedValue(new Response(null, { status: 503 }));
    firestore.setDoc.mockReturnValue(new Promise(() => {}));
    const result = submitContactInquiry(contact);
    await vi.advanceTimersByTimeAsync(8000);
    expect(await result).toMatchObject({ ok: false, storageMode: 'none' });
    expect(request).toHaveBeenCalledOnce();
    expect(Storage.prototype.setItem).not.toHaveBeenCalled();
  });
});
