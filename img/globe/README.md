# Globe (sección "Where we are")

Embed de Globestudio (globestudio.app, MIT, sin cuenta). La página pinta el disco; el iframe dibuja puntos, arcos y marcadores.

- Prueba: `sections/globe-test.html`
- `globe-static.png`: cuadro fijo (embed con `static=1`), fallback para reduced motion, sin WebGL 2 o si el iframe no carga en 10 s.
- Editar en el estudio: https://globestudio.app/looks/default?c=<mismo c> (tecla D → Share)

Config (`c`, va con `look=default&transparent=1&theme=light`):

```json
{"v":3,"selection":"world","backgroundStyle":"transparent","transparent":true,"density":60,"dotSize":7,"shape":"Circle","dotColor":"#9fb4dc",
 "globeSettings":{"autoSpinSpeed":10,"glow":false,"grid":false,"network":false,"surface":false,"data":true,"dataArcs":true,"dataMarkerColor":"#1d56bc",
  "dataPoints":[{"lat":26.12,"lng":-80.14,"value":12},{"lat":19.43,"lng":-99.13,"value":8},{"lat":-34.6,"lng":-58.38,"value":8}]}}
```

El globo mide 50 % del iframe: iframe al 180 % del contenedor, desplazado −40 %, para que coincida con el disco (`inset:5%`).
