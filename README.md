# La Ruta del Trineo · Maquehue

Juego local de 27 entregas sobre un mapa real de Padre Las Casas. El código utiliza Next.js, React, TypeScript y SQLite de Node.js. Esta carpeta contiene la aplicación completa para desarrollo local, incluidas las ilustraciones y la campanita.

## Abrir en Google Antigravity

1. Extrae el ZIP a una carpeta local con permisos de escritura. En Windows puedes usar `C:\Proyectos\ruta-del-trineo`.
2. En [Google Antigravity](https://antigravity.google/docs/getting-started/?hl=es&tab=ide) selecciona **Nuevo proyecto → Agregar carpeta**. Elige la carpeta que contiene package.json, crea el proyecto y usa el modo local.
3. Instala [Node.js](https://nodejs.org/) 24 o superior con npm si hace falta. Reinicia el editor si acabas de instalarlo.
4. En Windows puedes hacer doble clic en **INICIAR-WINDOWS.cmd**. También puedes usar la terminal del editor o pedirle al agente que ejecute las instrucciones de AGENTS.md. Usa un solo método de inicio.

### Instrucción para el agente

> Lee README.md y AGENTS.md. Prepara las dependencias, ejecuta las pruebas y la compilación e inicia el juego en modo local. Muéstrame la URL. Conserva el diseño y deja que yo configure la clave de Admin. No publiques el proyecto.

### Inicio desde la terminal

```sh
npm ci
npm run dev
```

Si PowerShell bloquea npm.ps1, usa `npm.cmd ci` y `npm.cmd run dev`. Abre [http://127.0.0.1:3000](http://127.0.0.1:3000) o la URL local que indique Next.js. Detén el servidor con Ctrl+C. Para abrirlo de nuevo basta con `npm run dev`.

## Primer uso

- En **Admin** elige una clave local de 10 a 120 caracteres y repítela. No hay usuario, contraseña predefinida ni recuperación automática. Guarda la clave.
- En **Familias → Agregar familia**, registra un nombre, sector, casita, dirección y teléfono chileno de nueve dígitos con o sin +56. Prueba primero con datos ficticios. Para revisar la entrega puedes filtrar la agenda por sector o buscar nombre, teléfono y dirección.
- WhatsApp abre el chat. Desde allí puedes tocar el teléfono para iniciar una llamada. El botón **Llamar** usa el marcador del dispositivo. Al abrir una dirección se envía esa búsqueda a Google Maps. La dirección no cambia la posición ilustrativa de la casa.
- Cierra Administración para bloquear la agenda. La sesión vence a los 15 minutos. Después de cinco errores de clave hay una espera de hasta cinco minutos.
- En el mapa selecciona una casita disponible, escribe tu nombre de trineo, toma la misión y confirma la entrega. En **Admin → Misiones** puedes liberar casitas de prueba sin borrar sus fichas.
- Prueba dos trineos desde una ventana normal y una privada en el mismo PC. El tablero consulta el progreso cada siete segundos cuando está visible y no hay un diálogo abierto. El vuelo y el sonido se reproducen en el navegador que confirma la entrega.

## Datos y límites

Esta edición empieza sin familias, misiones ni credenciales de la versión alojada. No se sincroniza con ella. Al usar la API por primera vez se crea `data/maquehue.sqlite`. Las fichas quedan en el disco local sin cifrado de archivo. La clave de Admin controla el acceso desde la aplicación. Protege la cuenta del equipo y la carpeta. Para respaldar, detén el servidor y copia la carpeta data completa a un lugar privado. No la subas a Git ni la incluyas en paquetes compartidos.

La reserva se vincula al navegador y al origen local. Usar otro puerto, cambiar entre localhost y 127.0.0.1 o borrar el almacenamiento del navegador cambia la identidad del equipo. Puedes recuperar una misión mediante **Admin → Misiones → Liberar casita**.

El fondo usa [OpenStreetMap](https://www.openstreetmap.org/copyright) y necesita internet, al igual que WhatsApp y Google Maps. Las 27 posiciones son de ejemplo. La vista pública del juego no incluye los contactos.

La aplicación solo atiende el equipo local. No se configuró un despliegue público. Para operar con voluntarios desde sus celulares se necesita una versión con cuentas, permisos y una base persistente compartida. Si se elige Vercel y Supabase, sustituye la persistencia SQLite por PostgreSQL y verifica el acceso a cada ficha en el servidor.

## Archivos principales

| Archivo | Responsabilidad |
| --- | --- |
| app/page.tsx | Flujo de juego, equipo, entregas y progreso |
| app/Map.tsx | Sectores, mapa, coordenadas ilustrativas y animación |
| app/art.tsx y app/globals.css | Personajes, casitas, nieve y diseño adaptable |
| app/Admin.tsx | Acceso y agenda de familias |
| app/api/ruta/route.ts | Entrada HTTP de la API local |
| lib/ruta.ts y lib/db.ts | Validación de acciones, sesiones y SQLite |
| tests/ruta.test.mjs | Pruebas con datos ficticios y almacenamiento aislado |
| public/campana.wav | Efecto de entrega |

## Verificación

Ejecuta con el servidor detenido para evitar que dos procesos usen la misma carpeta de compilación.

```sh
npm test
npm run typecheck
npm run build
npm start
```

Las pruebas crean bases en memoria o en un directorio temporal. No necesitan clave, servicios externos ni datos reales.
