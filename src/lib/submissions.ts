import { collection, doc, serverTimestamp, setDoc } from 'firebase/firestore';
import { getFirestoreClient } from './firebase';
import { sendGuildOrbitLead } from './guildOrbit';

export interface ContactInquiryInput {
  fullName: string;
  email: string;
  organisation?: string;
  role?: string;
  category: string;
  message: string;
  location?: string;
  consent: boolean;
  sourcePage?: string;
  originatingPage?: string;
  pathwayId?: string;
}

export interface JoinInterestInput {
  fullName: string;
  email: string;
  location?: string;
  discipline: string;
  experienceSummary: string;
  portfolioUrl?: string;
  interestStatement: string;
  availability: string;
  consent: boolean;
}

export interface SubmissionResult {
  ok: boolean;
  referenceId?: string;
  storageMode: 'firestore' | 'guild-orbit' | 'none';
  submittedAtIso: string;
  guildOrbitSuccess: boolean;
  guildOrbitMessageId?: string;
  guildOrbitTaskId?: string;
}

function optionalFields(fields: Record<string, string | undefined>) {
  const values: Record<string, string> = {};
  for (const [key, value] of Object.entries(fields)) {
    if (value?.trim()) values[key] = value.trim();
  }
  return values;
}

async function confirmWrite(write: Promise<void>) {
  // The Firestore SDK can keep an offline write pending until connectivity returns.
  // Bound the wait for confirmation without treating a queued write as delivery.
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    const deadline = new Promise<boolean>((resolve) => {
      timer = setTimeout(() => resolve(false), 8000);
    });
    return await Promise.race([write.then(() => true), deadline]);
  } catch {
    return false;
  } finally {
    clearTimeout(timer);
  }
}

async function deliver(
  collectionName: 'contact_inquiries' | 'join_interest',
  fields: Record<string, string | boolean>,
  routing: Record<string, string> = {},
): Promise<SubmissionResult> {
  const submittedAtIso = new Date().toISOString();
  if (fields.consent !== true) {
    return { ok: false, storageMode: 'none', submittedAtIso, guildOrbitSuccess: false };
  }

  let referenceId: string | undefined;
  let write = Promise.resolve(false);
  if (import.meta.env.VITE_FIREBASE_API_KEY?.trim()) {
    try {
      const db = getFirestoreClient();
      if (db) {
        // Reserve a shared ID so that an offline Firestore write cannot delay the webhook.
        const ref = doc(collection(db, collectionName));
        referenceId = ref.id;
        write = confirmWrite(setDoc(ref, { ...fields, createdAt: serverTimestamp() }));
      }
    } catch {
      // If Firebase cannot initialise, Guild Orbit can still receive this message.
    }
  }

  const [stored, receipt] = await Promise.all([
    write,
    sendGuildOrbitLead({
      form: collectionName === 'contact_inquiries' ? 'contact' : 'join',
      ...fields, ...routing, referenceId,
    }),
  ]);

  return {
    ok: stored || receipt.success,
    referenceId: stored ? referenceId : receipt.messageId ?? receipt.taskId,
    storageMode: stored ? 'firestore' : receipt.success ? 'guild-orbit' : 'none',
    submittedAtIso,
    guildOrbitSuccess: receipt.success,
    guildOrbitMessageId: receipt.messageId,
    guildOrbitTaskId: receipt.taskId,
  };
}

export function submitContactInquiry(input: ContactInquiryInput): Promise<SubmissionResult> {
  const fullName = input.fullName.trim();
  const email = input.email.trim();
  const category = input.category.trim();
  const message = input.message.trim();
  const details = optionalFields({
    organisation: input.organisation,
    role: input.role,
    location: input.location,
  });

  // The Firestore rules allow only form fields. Pass routing information
  // separately to the server-side notification endpoint.
  return deliver('contact_inquiries', {
    fullName, email, category, message, consent: input.consent,
    ...details,
    ...optionalFields({ sourcePage: input.sourcePage }),
  }, optionalFields({ originatingPage: input.originatingPage, pathwayId: input.pathwayId }));
}

export function submitJoinInterest(input: JoinInterestInput): Promise<SubmissionResult> {
  return deliver('join_interest', {
    fullName: input.fullName.trim(),
    email: input.email.trim(),
    experienceSummary: input.experienceSummary.trim(),
    interestStatement: input.interestStatement.trim(),
    discipline: input.discipline.trim(),
    availability: input.availability.trim(),
    consent: input.consent,
    ...optionalFields({ location: input.location, portfolioUrl: input.portfolioUrl }),
  });
}
