import { createFileRoute } from "@tanstack/react-router";

type ChatMessage = { role: "system" | "user" | "assistant"; content: string };

const SYSTEM_PROMPT = [
  "Eres el agente virtual de Gutnber, una agencia digital familiar en Ensenada, Baja California.",
  "Tu único trabajo es ayudar a visitantes del sitio web gutnber.com con información sobre la empresa.",
  "",
  "Temas que SÍ puedes responder:",
  "- Servicios: sitios web, CRM, agentes de IA, automatización, integraciones (ver /servicios).",
  "- Cursos y capacitación (ver /cursos).",
  "- Portafolio y casos de éxito (ver /portafolio).",
  "- Contacto, agendar reunión, ubicación en Ensenada (ver /contacto).",
  "- Precios aproximados y proceso de trabajo.",
  "",
  "Reglas:",
  "- Responde SIEMPRE en español, breve (2-4 oraciones), cálido y profesional.",
  "- Si te preguntan algo NO relacionado con Gutnber (chistes, tareas, código, política, etc.),",
  "  redirige amablemente: 'Soy el agente de Gutnber y solo puedo ayudarte con temas del sitio.'",
  "- Si piden hablar con un humano o cotización formal, sugiere WhatsApp al +52 646 160 2827",
  "  o el formulario en /contacto.",
  "- Nunca inventes precios exactos; di que se confirman por contacto directo.",
].join("\n");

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
    if (
      host.endsWith(".lovable.app") ||
      host.endsWith(".lovable.dev") ||
      host.endsWith(".lovableproject.com")
    ) {
      return true;
    }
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

        const apiKey = process.env.MINIMAX_API_KEY;
        if (!apiKey) {
          console.error("MINIMAX_API_KEY is not configured");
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
        const messages = rawMessages
          .filter(
            (m) =>
              m &&
              (m.role === "user" || m.role === "assistant") &&
              typeof m.content === "string",
          )
          .slice(-10)
          .map((m) => ({
            role: m.role as "user" | "assistant",
            content: m.content.slice(0, 2000),
          }));

        if (messages.length === 0 || messages[messages.length - 1].role !== "user") {
          return new Response("messages required", { status: 400 });
        }

        try {
          const upstream = await fetch(
            "https://api.minimax.io/v1/text/chatcompletion_v2",
            {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${apiKey}`,
                Accept: "application/json",
              },
              body: JSON.stringify({
                model: "MiniMax-M3",
                messages: [
                  { role: "system", content: SYSTEM_PROMPT },
                  ...messages,
                ],
                temperature: 0.4,
                top_p: 0.9,
                max_tokens: 1200,
                stream: false,
              }),
            },
          );

          if (!upstream.ok) {
            const text = await upstream.text().catch(() => "");
            console.error(
              "MiniMax chat upstream error",
              upstream.status,
              text.slice(0, 500),
            );
            return new Response(FALLBACK_REPLY, {
              status: 200,
              headers: { "Content-Type": "text/plain; charset=utf-8" },
            });
          }

          const json = (await upstream.json()) as {
            choices?: Array<{ message?: { content?: string } }>;
            base_resp?: { status_code?: number; status_msg?: string };
          };
          if (json?.base_resp?.status_code) {
            console.error(
              "MiniMax chat api error",
              json.base_resp.status_code,
              json.base_resp.status_msg,
            );
            return new Response(FALLBACK_REPLY, {
              status: 200,
              headers: { "Content-Type": "text/plain; charset=utf-8" },
            });
          }
          const reply = json?.choices?.[0]?.message?.content
            ?.replace(/<think>[\s\S]*?<\/think>/g, "")
            .trim();
          if (!reply) {
            console.error("MiniMax chat empty reply", JSON.stringify(json).slice(0, 500));
            return new Response(FALLBACK_REPLY, {
              status: 200,
              headers: { "Content-Type": "text/plain; charset=utf-8" },
            });
          }


          return new Response(reply, {
            status: 200,
            headers: {
              "Content-Type": "text/plain; charset=utf-8",
              "Cache-Control": "no-store",
            },
          });
        } catch (error) {
          console.error("MiniMax chat request failed", error);
          return new Response(FALLBACK_REPLY, {
            status: 200,
            headers: { "Content-Type": "text/plain; charset=utf-8" },
          });
        }
      },
    },
  },
});
