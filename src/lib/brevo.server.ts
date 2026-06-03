// Brevo (Sendinblue) integration via Lovable connector gateway.
// Upserts contacts and applies tags so course registrations flow into the CRM
// and can trigger Brevo automations.

const GATEWAY_URL = "https://connector-gateway.lovable.dev/brevo";

function getKeys() {
  const lovableKey = process.env.LOVABLE_API_KEY;
  const brevoKey = process.env.BREVO_API_KEY;
  if (!lovableKey) throw new Error("LOVABLE_API_KEY is not configured");
  if (!brevoKey) throw new Error("BREVO_API_KEY is not configured");
  return { lovableKey, brevoKey };
}

function authHeaders() {
  const { lovableKey, brevoKey } = getKeys();
  return {
    "Content-Type": "application/json",
    Authorization: `Bearer ${lovableKey}`,
    "X-Connection-Api-Key": brevoKey,
  } as Record<string, string>;
}

export interface UpsertContactInput {
  email: string;
  firstName?: string;
  lastName?: string;
  phone?: string | null;
  attributes?: Record<string, unknown>;
  /** Tag names to ensure exist and to attach to this contact. */
  tags?: string[];
}

/**
 * Create or update a Brevo contact. Uses createContact with updateEnabled=true
 * so we don't need a separate "exists" check.
 */
export async function upsertBrevoContact(input: UpsertContactInput): Promise<void> {
  const headers = authHeaders();

  // 1) Ensure each tag exists as a list-independent "tag" via Brevo's "folders/lists"
  //    is overkill — Brevo uses contact "attributes" of category=category for tags,
  //    OR free-text tags via the `TAGS` attribute (multi-value text). We use TAGS attribute.
  const attributes: Record<string, unknown> = { ...(input.attributes ?? {}) };
  if (input.firstName) attributes.FIRSTNAME = input.firstName;
  if (input.lastName) attributes.LASTNAME = input.lastName;
  if (input.phone) attributes.SMS = input.phone;
  if (input.tags && input.tags.length > 0) {
    // Brevo TAGS attribute accepts a comma-separated string
    attributes.TAGS = input.tags.join(",");
  }

  const body = {
    email: input.email.toLowerCase(),
    attributes,
    updateEnabled: true,
  };

  const res = await fetch(`${GATEWAY_URL}/contacts`, {
    method: "POST",
    headers,
    body: JSON.stringify(body),
  });

  if (!res.ok && res.status !== 204) {
    const text = await res.text().catch(() => "");
    throw new Error(`Brevo upsert failed (${res.status}): ${text}`);
  }
}

export interface SendTransactionalEventInput {
  email: string;
  eventName: string;
  properties?: Record<string, unknown>;
}

/**
 * Track a custom event in Brevo to trigger automations.
 * Uses the /v3/events endpoint (Tracker API via gateway).
 */
export async function trackBrevoEvent(input: SendTransactionalEventInput): Promise<void> {
  const headers = authHeaders();
  const body = {
    event_name: input.eventName,
    identifiers: { email_id: input.email.toLowerCase() },
    event_properties: input.properties ?? {},
  };
  const res = await fetch(`${GATEWAY_URL}/events`, {
    method: "POST",
    headers,
    body: JSON.stringify(body),
  });
  if (!res.ok && res.status !== 204) {
    const text = await res.text().catch(() => "");
    // Don't throw — events are non-critical
    console.warn(`Brevo event failed (${res.status}): ${text}`);
  }
}
