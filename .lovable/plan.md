## Plan: Hero slider con promo de curso gratis

Convertir la sección hero del home en un slider de 2 slides con auto-play cada 6s y dots para navegar manualmente.

### Slide 1 — Gutnber (actual)
Se mantiene exactamente como está: shader backdrop, BraceMark + BraceWordmark, subtítulo, botón "CLICK TO ENTER → /precios", contador.

### Slide 2 — Promo curso gratis
Mismo lienzo (min-h-[92vh], vignette, corner labels reutilizados) con estilo coherente al branding actual:
- Kicker: `<Brace>GUTNBER · ACADEMIA</Brace>`
- Badge "GRATIS" tipo marker-bg
- Título grande del curso (toma el `name` del primer producto tipo `course` con variante `free`)
- Subtítulo corto (description del producto, truncado)
- CTA principal `marker-bg`: "TOMAR CURSO GRATIS → /cursos"
- Mismo halftone strip para mantener ritmo visual
- Si no hay ningún curso gratis publicado, el slide 2 simplemente no se renderiza y el hero vuelve a ser estático

### Comportamiento
- Auto-play cada 6000ms, cambia al siguiente slide
- Dots abajo (encima del contador) para saltar manualmente
- Al hacer clic en un dot se pausa el auto-play (queda en manual) para no marear al usuario
- Transición con framer-motion: fade + ligero slide horizontal (`AnimatePresence` mode="wait")
- Respeta `prefers-reduced-motion`: si está activo, no hay auto-play ni animación de transición

### Implementación técnica
- Editar solo `src/routes/index.tsx`
- Nuevo subcomponente `HeroSlider` dentro del mismo archivo que envuelve los dos slides
- Reutiliza el query existente `listVisibleProductsByTypes(["course"])` que ya está más abajo en la página — lo subimos antes del hero para filtrar el primer curso con `product_variants` de tipo `free`
- Los corner labels (esquinas) quedan fijos fuera del slider para no parpadear entre slides
- Sin cambios en base de datos, sin nuevos archivos, sin nuevas dependencias

### Archivos afectados
- `src/routes/index.tsx`
