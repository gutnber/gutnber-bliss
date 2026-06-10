## Diagnóstico

Probé directo la API de NVIDIA con tu `NVIDIA_API_KEY` y `meta/llama-3.3-70b-instruct`:
- Petición normal → 200 OK, responde bien.
- Petición con `stream: true` → 200 OK, SSE bien.

La API y la key funcionan. El problema está en el reenvío del stream SSE dentro del Worker (Cloudflare/edge runtime de TanStack): el `getReader()` sobre `upstream.body` está fallando en producción y por eso el handler cae al `FALLBACK_REPLY` ("Escríbenos por WhatsApp…") — que es exactamente lo que ves.

## Solución

Reescribir `src/routes/api/chat.ts`:

1. **Quitar el streaming SSE.** Llamar a NVIDIA con `stream: false`, leer `choices[0].message.content` como JSON y devolver el texto completo. El `ChatWidget` ya lee el body como stream, así que funciona igual (la respuesta aparece de golpe en vez de letra por letra, a cambio de robustez total).
2. **Cambiar el modelo a `nvidia/llama-3.1-nemotron-70b-instruct`** (Nemotron, el que originalmente querías). Es el modelo recomendado de NVIDIA para asistentes conversacionales en español y tiene mejor seguimiento de instrucciones que Llama base.
3. **Reforzar el system prompt** para que el agente sólo conteste sobre Gutnber (servicios, precios, cursos, contacto, ubicación en Ensenada). Si preguntan algo fuera de tema, redirige amablemente al WhatsApp +52 646 160 2827 o a `/contacto`. Mencionar explícitamente las secciones del sitio: `/servicios`, `/cursos`, `/portafolio`, `/contacto`.
4. **Mejorar logs de error**: cuando NVIDIA falle, log con `status` + primeros 500 chars del body en `console.error` para depurar futuros problemas vía `server-function-logs`.
5. **Params**: `temperature: 0.4`, `max_tokens: 600`, `top_p: 0.9` (respuestas concisas y enfocadas).
6. **No tocar** `ChatWidget.tsx`, la validación de origen, ni nada más.

## Archivos a modificar

- `src/routes/api/chat.ts` — reemplazar el bloque fetch + transformación SSE por una llamada JSON normal con el nuevo prompt y modelo.

## Nota sobre "Ollama"

Ollama es un runtime para correr LLMs **locales** en tu computadora; NVIDIA no lo hospeda en su API. Tu llave `nvapi-…` da acceso al catálogo de modelos hosteados de NVIDIA (Llama, Nemotron, Mistral, etc.), y Nemotron 70B es la mejor opción para tu caso.
