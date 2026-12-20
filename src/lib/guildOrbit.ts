export interface GuildOrbitLeadResponse {
  success: boolean;
  messageId?: string;
  taskId?: string;
}

export async function sendGuildOrbitLead(
  payload: { form: 'contact' | 'join'; [field: string]: string | boolean | undefined }
): Promise<GuildOrbitLeadResponse> {
  const controller = new AbortController();
  let timer: ReturnType<typeof setTimeout> | undefined;

  try {
    const request = fetch('/api/enquiry', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      mode: 'same-origin',
      redirect: 'error',
      body: JSON.stringify(payload),
      signal: controller.signal,
    }).then(async (response) => {
      // A static SPA fallback can return the homepage with HTTP 200.
      if (!response.ok) return { success: false };
      const receipt = await response.json();
      if (receipt?.success !== true) return { success: false };
      return { success: true, messageId: receipt.messageId, taskId: receipt.taskId };
    });

    const deadline = new Promise<GuildOrbitLeadResponse>((resolve) => {
      timer = setTimeout(() => {
        resolve({ success: false });
        controller.abort();
      }, 8000);
    });
    return await Promise.race([request, deadline]);
  } catch {
    return { success: false };
  } finally {
    clearTimeout(timer);
  }
}
