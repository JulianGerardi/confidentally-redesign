# Retratos de roles (ficticios, SAMPLE)

Personas que no existen, generadas con Gemini (2026-12-15) y recortadas de `../dentists/_grid-original.png`. Reemplazar antes de publicar.
Fondo celeste del original pasado a blanco puro (#ffffff) para usar con `mix-blend-mode: multiply` sobre una card teñida. 720×720, sin metadatos.

| Archivo | Rol | Persona | Celda del grid |
|---|---|---|---|
| dentist.png | Dentist | Mujer sudasiática, 40s, guardapolvo blanco sobre blusa estampada | fila 3, col 2 (= d8.jpg) |
| frontdesk.png | Front desk | Hombre latino, 40s, camisa azul oscuro | fila 3, col 3 (= d9.jpg) |
| owner.png | Practice owner / manager | Mujer rubia, 40s, camisa azul oscuro | fila 1, col 3 (= d3.jpg) |

Ojo: son las mismas caras que d8, d9 y d3 de los testimonios de ejemplo; no mostrarlas juntas con otro nombre. d9 ya no está en el wall (2026-12-16): esa entrada es Dr. Nathan Brooks con iniciales.
Encuadre de hombros para arriba (no de cintura), porque el original es así. Se buscó generar retratos nuevos en Gemini, pero Chrome no respondía.

## Recortes usados en la web (2026-12-16)
`dentist-cut.webp`, `frontdesk-cut.webp`, `owner-cut.webp`: 480×480 con fondo transparente, para la sección #roles de index.html. Salen de los PNG de arriba: el blanco que toca los bordes de arriba y de los costados se quita y se borra un borde pálido de pocos px. También son SAMPLE.
Rehechos el 2026-12-16 con `scratchpad/pw/cut2.py`: en la zona de la cabeza se quita el fondo pálido o frío conectado al borde, en el guardapolvo sólo el blanco puro; se queda el componente más grande, se erosiona 2 px, se borran píxeles claros sin color a menos de 6 px del borde y se suaviza el alfa (blur 1.2). Revisados sobre magenta sin manchas blancas.
