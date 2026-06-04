import { createFileRoute } from "@tanstack/react-router";

type ChatMessage = { role: "system" | "user" | "assistant"; content: string };

const SYSTEM_PROMPT =
  "Eres el agente virtual de Gutnber, una agencia digital familiar en Ensenada, BC. " +
  "Ayudas a visitantes con información sobre servicios (sitios web, CRM, IA, agentes, automatización), " +
  "precios, cursos y contacto. Responde en español, breve, cálido y profesional. " +
  "Si piden hablar con un humano, sugiere WhatsApp al +52 646 160 2827 o el formulario de /contacto.";

const FALLBACK_REPLY =
  "Ahora mismo no pude conectar con el agente virtual. Escríbenos por WhatsApp al +52 646 160 2827 y te atendemos directo.";

const ALLOWED_ORIGIN_HOSTS = new Set([
  "gutnber.com",
  "www.gutnber.com",
  "localhost",
  "127.0.0.1",
]);

function isAllowedOrigin(request: Request): boolean {
  const origin = request.headers.get("origin") ?? request.headers.get("referer");
  if (!origin) return false;
  try {
    const host = new URL(origin).hostname.toLowerCase();
    if (ALLOWED_ORIGIN_HOSTS.has(host)) return true;
    // Lovable preview / published subdomains
    if (host.endsWith(".lovable.app") || host.endsWith(".lovable.dev")) return true;
    return false;
  } catch {
    return false;
  }
}

export const Route = createFileRoute("/api/chat")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        if (!isAllowedOrigin(request)) {
          return new Response("Forbidden", { status: 403 });
        }

        const apiKey = process.env.NVIDIA_API_KEY;
        if (!apiKey) {
          console.error("NVIDIA_API_KEY is not configured");
          return new Response(FALLBACK_REPLY, {
            status: 200,
            headers: { "Content-Type": "text/plain; charset=utf-8" },
          });
        }

        let body: { messages?: ChatMessage[] };
        try {
          body = (await request.json()) as { messages?: ChatMessage[] };
        } catch {
          return new Response("Invalid JSON", { status: 400 });
        }

        const rawMessages = Array.isArray(body.messages) ? body.messages : [];
        // Strip any non-user roles (prevents system prompt injection) and cap size.
        const messages = rawMessages
          .filter((m) => m && m.role === "user" && typeof m.content === "string")
          .slice(-10)
          .map((m) => ({ role: "user" as const, content: m.content.slice(0, 2000) }));
        if (messages.length === 0) {
          return new Response("messages required", { status: 400 });
        }

        let upstream: Response;
        try {
          upstream = await fetch(
            "https://integrate.api.nvidia.com/v1/chat/completions",
            {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${apiKey}`,
                Accept: "text/event-stream",
              },
              body: JSON.stringify({
                model: "nvidia/nvidia-nemotron-nano-9b-v2",
                messages: [
                  { role: "system", content: SYSTEM_PROMPT },
                  ...messages.map((m) => ({ role: m.role, content: m.content })),
                ],
                temperature: 0.6,
                top_p: 0.95,
                max_tokens: 1024,
                stream: true,
              }),
            },
          );
        } catch (error) {
          console.error("NVIDIA chat request failed", error);
          return new Response(FALLBACK_REPLY, {
            status: 200,
            headers: { "Content-Type": "text/plain; charset=utf-8" },
          });
        }

        if (!upstream.ok || !upstream.body) {
          const text = await upstream.text().catch(() => "");
          console.error("NVIDIA chat upstream error", upstream.status, text);
          return new Response(FALLBACK_REPLY, {
            status: 200,
            headers: { "Content-Type": "text/plain; charset=utf-8" },
          });
        }

        // Transform OpenAI-compatible SSE into a plain text stream of deltas.
        const decoder = new TextDecoder();
        const encoder = new TextEncoder();
        const stream = new ReadableStream<Uint8Array>({
          async start(controller) {
            const reader = upstream.body!.getReader();
            let buffer = "";
            let wroteText = false;
            try {
              while (true) {
                const { done, value } = await reader.read();
                if (done) break;
                buffer += decoder.decode(value, { stream: true });
                const lines = buffer.split("\n");
                buffer = lines.pop() ?? "";
                for (const raw of lines) {
                  const line = raw.trim();
                  if (!line.startsWith("data:")) continue;
                  const data = line.slice(5).trim();
                  if (!data || data === "[DONE]") continue;
                  try {
                    const json = JSON.parse(data);
                    const delta: string =
                      json?.choices?.[0]?.delta?.content ?? "";
                    if (delta) {
                      wroteText = true;
                      controller.enqueue(encoder.encode(delta));
                    }
                  } catch {
                    // ignore malformed chunk
                  }
                }
              }
            } catch (err) {
              console.error("NVIDIA chat stream failed", err);
              if (!wroteText) controller.enqueue(encoder.encode(FALLBACK_REPLY));
            }
            controller.close();
          },
        });

        return new Response(stream, {
          headers: {
            "Content-Type": "text/plain; charset=utf-8",
            "Cache-Control": "no-cache",
          },
        });
      },
    },
  },
});
