import { CONTACT_CONTENT, JOIN_CONTENT, PARTNERS_CONTENT } from '../src/data/siteContent.js';

const maxBytes = 48 * 1024;

function text(value: unknown, max: number, min = 1): value is string {
  return typeof value === 'string' && value.length <= max && value.trim().length >= min;
}

function validLink(value: unknown, max: number) {
  if (value === undefined) return true;
  if (!text(value, max)) return false;
  try {
    const url = new URL(value);
    return url.protocol === 'https:' || url.protocol === 'http:';
  } catch {
    return false;
  }
}

// Construct the notification here. Clients cannot specify a destination, task,
// arbitrary metadata, subject, or notification source.
function notification(input: unknown) {
  if (!input || typeof input !== 'object' || Array.isArray(input)) return;
  const data = input as Record<string, unknown>;
  const { form, fullName, email, referenceId, consent, ...fields } = data;
  if (consent !== true || !text(fullName, 120) || !text(email, 180)
    || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
    || (referenceId !== undefined && (!text(referenceId, 64) || !/^[\w-]+$/.test(referenceId)))) return;

  const sender = { name: fullName.trim(), email, createTask: true };
  const common = { source: 'Revatya Website', referenceId };
  if (form === 'contact') {
    const { category, message, organisation, role, location, sourcePage, originatingPage, pathwayId, ...unknown } = fields;
    if (Object.keys(unknown).length || !text(message, 5000, 10)
      || !CONTACT_CONTENT.enquiryTypes.some((item) => item === category)
      || ![organisation, role, location].every((value) => value === undefined || text(value, 200))
      || !validLink(sourcePage, 200)
      || (originatingPage !== undefined && originatingPage !== 'Partners Page' && originatingPage !== 'Contact Page')
      || (pathwayId !== undefined && !PARTNERS_CONTENT.pathways.some((pathway) => pathway.id === pathwayId))) return;

    const partner = originatingPage === 'Partners Page' || /partnership|collaboration/i.test(String(category));
    return {
      ...sender,
      subject: (partner ? 'Partnership Inquiry: ' : 'Inquiry: ') + category,
      message: message.trim(),
      metadata: {
        ...common, category, organisation, role, location,
        originatingPage: originatingPage ?? (partner ? 'Partners Page' : 'Contact Page'),
        pathway: pathwayId, linkOrReference: sourcePage,
      },
    };
  }
  if (form === 'join') {
    const { discipline, availability, experienceSummary, interestStatement, location, portfolioUrl, ...unknown } = fields;
    if (Object.keys(unknown).length || !JOIN_CONTENT.contributionAreas.some((area) => area === discipline)
      || !JOIN_CONTENT.formats.some((format) => format === availability)
      || !text(experienceSummary, 5000, 10) || !text(interestStatement, 5000, 10)
      || (location !== undefined && !text(location, 500)) || !validLink(portfolioUrl, 500)) return;

    return {
      ...sender,
      subject: 'Contributor Interest: ' + discipline,
      message: interestStatement.trim() + '\n\n**Experience:**\n' + experienceSummary.trim(),
      metadata: { ...common, originatingPage: 'Join / Contributor Page', discipline, availability, location, portfolioUrl },
    };
  }
}

function fail(status: number) {
  return Response.json({ success: false }, { status, headers: { 'Cache-Control': 'no-store' } });
}

async function readBody(request: Request) {
  const reader = request.body?.getReader();
  if (!reader) return;
  const decoder = new TextDecoder();
  let bytes = 0;
  let body = '';
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    bytes += value.byteLength;
    if (bytes > maxBytes) {
      await reader.cancel();
      return;
    }
    body += decoder.decode(value, { stream: true });
  }
  return JSON.parse(body + decoder.decode());
}

export async function handleEnquiry(request: Request, env: Record<string, string | undefined>) {
  if (request.method !== 'POST') return fail(405);
  if (request.headers.get('origin') !== new URL(request.url).origin) return fail(403);
  if (request.headers.get('content-type')?.split(';')[0].trim().toLowerCase() !== 'application/json') return fail(415);
  if (Number(request.headers.get('content-length')) > maxBytes) return fail(413);

  const payload = notification(await readBody(request).catch(() => null));
  if (!payload) return fail(400);

  const webhook = env.GUILD_ORBIT_WEBHOOK_URL?.trim() || env.VITE_GUILD_ORBIT_WEBHOOK_URL?.trim();
  if (!webhook || !webhook.startsWith('https://')) return fail(503);

  try {
    const response = await fetch(webhook, {
      method: 'POST',
      redirect: 'error',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(7000),
    });
    if (!response.ok) return fail(502);
    const receipt = await response.json();
    if (receipt?.success === false || receipt?.ok === false || receipt?.error) return fail(502);
    const messageId = text(receipt?.messageId, 160) ? receipt.messageId : undefined;
    const taskId = text(receipt?.taskId, 160) ? receipt.taskId : undefined;
    if (receipt?.success !== true && receipt?.ok !== true && !messageId && !taskId) return fail(502);

    // Omit all upstream response details except the delivery receipt.
    return Response.json({ success: true, messageId, taskId }, { headers: { 'Cache-Control': 'no-store' } });
  } catch {
    return fail(502);
  }
}

export function POST(request: Request) {
  return handleEnquiry(request, process.env);
}
