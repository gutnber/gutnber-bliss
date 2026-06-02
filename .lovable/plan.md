## Objetivo

Extender los 7 videos de disciplinas (`01.mp4` … `07.mp4`) agregando una **segunda escena** a cada uno, manteniendo el mismo estilo editorial (Gutnber / Ensenada, papel + tinta + marker, mono + serif).

Hoy cada video dura 6s (180 frames @ 30fps). Pasarán a **~12s (360 frames)** con dos actos por disciplina y una transición limpia entre ellos.

## Plan

1. **Estructura por video**
   - Acto 1 = la escena actual (sin cambios visuales) → 150 frames.
   - Transición = `TransitionSeries` con `wipe` o `slide` (30 frames).
   - Acto 2 = nueva escena temática, 180 frames.
   - El `Chrome` (corner marks, número, kicker, título inferior) se mantiene persistente a lo largo de todo el video; el kicker cambia ligeramente en el acto 2 para indicar progresión (p.ej. `Sistema de marca → Aplicaciones`).

2. **Segundas escenas (una por disciplina)**
   - **01 Identidad** → "Aplicaciones": logo en tarjeta de presentación, sello, y mockup de papelería que aparecen en stagger.
   - **02 Redes Sociales** → "Calendario editorial": grid semanal tipo planner con posts marcados día por día y métricas que suben.
   - **03 CRM & Automatización** → "Flujo de automatización": diagrama de nodos (Trigger → Condición → Email → CRM) con líneas que se dibujan y un "ping" en cada nodo.
   - **04 AI Voice & Agents** → "Transcripción en vivo": burbujas de chat tipo terminal (USER / AGENT) escribiéndose con typewriter, sobre un medidor de nivel.
   - **05 Webmaster & Sitios** → "Responsive + deploy": el mockup del acto 1 se encoge a mobile, aparece un badge `DEPLOYED` y una barra de progreso de build.
   - **06 Video + IA** → "Timeline de edición": pista multicapa (video / audio / FX) con clips que se acomodan y un playhead que recorre.
   - **07 Estrategia** → "Roadmap trimestral": cuatro columnas Q1–Q4 con hitos que aparecen en cascada, conectados al diagrama del acto 1.

3. **Cambios técnicos**
   - `remotion/src/Root.tsx`: subir `DURATION` de 180 a 360.
   - `remotion/src/MainVideo.tsx`:
     - Importar `TransitionSeries`, `linearTiming`/`springTiming` y un preset (`wipe` o `slide`) de `@remotion/transitions`.
     - Añadir 7 nuevos componentes `SceneXxxB` (uno por disciplina) siguiendo el mismo lenguaje visual (paleta `theme.ts`, mono/serif, grain).
     - Reemplazar el `<Sequence>` único dentro de `DisciplineVideo` por un `TransitionSeries` con Acto 1 (150f) + transición (30f) + Acto 2 (180f).
     - `Chrome` sigue por encima como capa persistente; opcional: animar el kicker con un cross-fade al entrar el acto 2.
   - No tocar `theme.ts`, ni el componente `DisciplinesAccordion`, ni rutas. El acordeón ya consume `/discipline-videos/0X.mp4` y seguirá igual; solo se reemplazan los archivos.

4. **Render**
   - Ejecutar `remotion/scripts/render-remotion.mjs` (ya existe) para regenerar los 7 MP4 en `public/discipline-videos/`.
   - QA: revisar un frame intermedio de cada video (≈frame 200, ya dentro del acto 2) con `bunx remotion still` para confirmar layout antes de aceptar.

## Fuera de alcance

- No se cambian textos del acordeón ni el orden de las disciplinas.
- No se añade audio ni voiceover.
- No se modifican otras rutas, billing, ni admin.

¿Procedo así, o prefieres que algún acto 2 cuente una historia distinta a la propuesta?