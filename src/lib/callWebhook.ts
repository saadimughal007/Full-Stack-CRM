import type { Lead } from "@/types";

export interface CallWebhookPayload {
  session_id: string;
  caller_name: string;
  phone_number: string;
  preferred_slot: string;
  message: string;
  timestamp: string;
  channel: string;
}

/**
 * Triggers an automated outbound call / booking via Make.com webhook.
 * Sends the exact payload structure required by the CRM calendar flow.
 */
export async function triggerOutboundCall(
  lead: Lead,
  selectedDateTimeISO: string,
  reason: string
): Promise<void> {
  const payload: CallWebhookPayload = {
    session_id: `crm-booking-${Date.now()}`,
    caller_name: lead.name,
    phone_number: lead.phone,
    preferred_slot: selectedDateTimeISO,
    message: reason,
    timestamp: new Date().toISOString(),
    channel: "crm_calendar_outbound",
  };

  const response = await fetch(
    "https://hook.us2.make.com/mtg4ivaqsucg76d7hicu4b1c9iz8w5sm",
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    }
  );

  if (!response.ok) {
    throw new Error(`Webhook failed with status ${response.status}`);
  }
}
