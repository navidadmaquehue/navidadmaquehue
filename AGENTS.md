# La Ruta del Trineo

Este proyecto es la edición local de un juego navideño de servicio para Maquehue 1 y Maquehue 2 en Padre Las Casas, Chile. Mantén el lenguaje natural de Chile y la identidad visual del juego.

## Al abrir por primera vez

1. Revisa README.md y package.json. Trabaja en esta carpeta sin generar otro proyecto.
2. Comprueba Node.js 24 o superior. Si faltan las dependencias, usa `npm ci`. En PowerShell se puede usar `npm.cmd`.
3. Corre `npm test`, `npm run typecheck` y `npm run build` antes de levantar `npm run dev`. Indica la URL local y los resultados comprobados. Si el servidor ya está activo, úsalo.
4. Para revisar la interfaz, abre el mapa y el formulario de Admin. Deja que el propietario elija su clave. Usa las pruebas automatizadas para modificar datos ficticios en bases aisladas.
5. Si se solicita un cambio, identifica los archivos afectados, implementa la modificación y repite las verificaciones correspondientes.

## Qué se debe conservar

- Las 27 casas son ilustrativas. Maquehue 1 tiene las casas 01 a 14 y Maquehue 2 las casas 15 a 27. Al modificar su distribución, revisa la validación del servidor, la agenda, el progreso y las pruebas.
- El mapa permite tomar una misión, liberarla y marcarla como entregada. Una entrega enciende la casa y activa el trineo y la campana. Cada navegador conserva su identidad local.
- Administración gestiona familias, direcciones, teléfonos y misiones. Las casitas tienen una sola reserva activa y una sola ficha por número.
- Mantén los nombres de familias, teléfonos, direcciones, secretos de sesión y datos de acceso fuera de las respuestas del mapa, la consola y el repositorio. No uses datos privados como fixtures.
- La carpeta data contiene archivos locales privados. No la leas para entender el código. Para investigar el modelo de datos usa lib/db.ts y tests/ruta.test.mjs. Nunca la agregues al control de versiones.
- La edición local corre en loopback. Si se solicita acceso multiusuario real, planifica autenticación, perfiles, permisos y almacenamiento persistente antes de abrir la red. No publiques ni conectes cuentas externas por iniciativa propia.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
