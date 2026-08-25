// src/lib/callWebhook.ts
//
// Demo-only: this makes a direct client-side POST to the Make.com webhook.
// The webhook URL is visible in the compiled JS bundle — that's expected
// for a lightweight, no-backend demo, but don't reuse this pattern for
// anything that needs the URL kept secret. For that, add a tiny server
// proxy (Netlify Function, Supabase Edge Function, etc.) later.

import { Lead } from "@/types";

const MAKE_WEBHOOK_URL =
  "https://hook.us2.make.com/mtg4ivaqsucg76d7hicu4b1c9iz8w5sm";

export async function triggerOutboundCall(lead: Lead): Promise<void> {
  const payload = {
    session_id: `demo-crm-${Date.now()}`,
    caller_name: lead.name,
    phone_number: lead.phone,
    message: `Initiate automated outbound call to ${lead.name}`,
    timestamp: new Date().toISOString(),
    channel: "crm_outbound",
  };

  const response = await fetch(MAKE_WEBHOOK_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    throw new Error(`Webhook failed with status ${response.status}`);
  }
}
