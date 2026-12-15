# PIPA BAR — Manual Técnico, Operativo y de Configuración

Ubicación del local: **Av. J. P. Tormey 580, Rojas, Buenos Aires**  
Concepto: **PIPA — TU LUGAR DE ENCUENTRO**

Este documento detalla la arquitectura completa del sitio, cómo configurarlo, cómo operar el CMS sin tocar código, cómo conectar **Fudo**, **Google Maps**, **GA4 / GTM / Meta Pixel**, y qué archivo cumple cada función dentro del repositorio.

---

## 1. Arquitectura General y Sistema de Ventanas Apiladas

A diferencia de una web clásica con scroll largo, PIPA funciona con un **sistema de ventanas apiladas (Click & Projection)**:

1. **Fondo único fijo**: Una sola imagen (`hero_bg_url`) con desenfoque (`blur-xl`) y capa oscura (`bg-gradient-to-b`) que nunca cambia al navegar (`src/App.tsx`).
2. **Capa Home (Nivel 0)**:
   - Barra superior fija con accesos: `Nosotros`, `Carta`, `Experiencia`, `Promociones y Eventos`, `Pedidos`, `Ubicación y Contacto` + botón `CMS`.
   - Bloque central con marca `PIPA` y botón principal `START` estilo glassmorphism.
   - Pie de página con dirección, accesos rápidos, Instagram y `Privacidad`.
   - **Botones flotantes fijos (esquina inferior derecha)**: accesos directos permanentes a **Google Maps (`Maps`)**, **Instagram** y **WhatsApp**.
3. **Proyección de Ventanas (`src/components/WindowFrame.tsx`)**:
   - Cada clic en `START` o en el menú proyecta una ventana flotante nueva adelante (escala + perspectiva 3D + fade).
   - Las ventanas anteriores permanecen visibles detrás, más chicas, oscuras y desenfocadas; hacer clic sobre una ventana trasera la trae nuevamente al frente.
   - Se puede retroceder con `Volver`, `X`, `Escape` o tocando el fondo.
4. **Apertura directa por URL (SEO / enlaces compartidos)**:
   - Se puede abrir cualquier ventana directamente agregando `?win=`:
     - `?win=nosotros`
     - `?win=carta`
     - `?win=experiencia`
     - `?win=promociones`
     - `?win=pedidos`
     - `?win=ubicacion`
     - `?win=privacidad`
     - `?win=admin`

---

## 2. Mapa de Archivos del Proyecto

| Archivo / Carpeta | Responsabilidad |
| :--- | :--- |
| `server.ts` | Servidor Express (puerto `3000`) que sirve API pública, API protegida del CMS, middleware de seguridad, Vite en desarrollo o `dist/` en producción, y cron de Fudo cada 15 min. |
| `src/App.tsx` | Orquestador principal: fondo fijo, barra superior, capa Home, pila de ventanas y botones flotantes (`Maps`, `Instagram`, `WhatsApp`). |
| `src/components/WindowFrame.tsx` | Contenedor glassmorphism con animación 3D de entrada, breadcrumb de navegación y controles de pila. |
| `src/components/windows/NosotrosWindow.tsx` | Historia, filosofía, diferenciales y fotos del local. |
| `src/components/windows/CartaWindow.tsx` | Menú filtrado por categorías. Lee solo productos con `isCustomerVisible = true` desde PostgreSQL (nunca hardcodeado). |
| `src/components/windows/ExperienciaWindow.tsx` | Galería fotográfica del patio/barra y reproductor de video MP4 si está configurado en el CMS. |
| `src/components/windows/PromocionesWindow.tsx` | Vista pública de **Próximos Eventos** y **Promociones de la Casa**. No muestra estadísticas ni cantidades internas a clientes. |
| `src/components/windows/PedidosWindow.tsx` | Tienda online dentro de PIPA: muestra los productos sincronizados desde Fudo, permite armar el pedido con cantidades y al confirmar con **Listo / Pedir** lo envía directo a Fudo sin redirecciones externas. |
| `src/components/windows/UbicacionWindow.tsx` | Mapa interactivo Google Maps Platform, botón *Cómo llegar*, WhatsApp, Instagram, horarios y formulario de contacto protegido contra spam. |
| `src/components/windows/AdminWindow.tsx` | Panel CMS protegido por Google Sign-In (Firebase Auth) para editar todo el sitio sin programar. |
| `src/components/windows/PrivacidadWindow.tsx` | Aviso de privacidad, uso de mapas, cookies de medición y datos de contacto. |
| `src/db/schema.ts` | Esquema PostgreSQL con Drizzle ORM (`users`, `products`, `orders`, `sales`, `events_stats`, `promos_events`, `site_settings`, `contact_messages`). |
| `src/db/repository.ts` | Consultas SQL, seed inicial, filtrado público de promociones/eventos con vencimiento por fecha y lógica de sincronización con Fudo. |
| `src/middleware/auth.ts` | Verifica el `Bearer Token` de Firebase Auth y valida rol `admin` en todas las rutas `/api/admin/*`. |
| `src/lib/firebase.ts` / `firebase-admin.ts` | Inicialización de Firebase Auth cliente y verificación de tokens en backend. |
| `src/lib/analytics.ts` | SEO dinámico por ventana (`updateWindowSeo`), inyección de GA4 / GTM / Meta Pixel (`initMeasurementTags`) y registro de conversiones (`trackConversion`). |
| `supabase/migrations/001_pipa_schema.sql` | Script SQL equivalente con políticas RLS para entorno Supabase. |
| `supabase/functions/sync-fudo/index.ts` | Edge Function lista para Supabase que renueva token Fudo cada 24 h y sincroniza productos, ventas y estadísticas. |
| `public/sitemap.xml` y `public/robots.txt` | Indexación para Google Search Console y buscadores. |
| `index.html` | Metadatos base OpenGraph/Twitter y datos estructurados Schema.org (`BarOrPub`). |

---

## 3. Variables de Entorno (`.env`)

Completá estas variables en el entorno o archivo `.env` (referencia en `.env.example`):

| Variable | Uso | Dónde se ejecuta |
| :--- | :--- | :--- |
| `VITE_GOOGLE_MAPS_API_KEY` | Clave pública de Google Maps Platform (Maps JS + Places API New). | Navegador |
| `VITE_GA4_ID` | ID opcional de Google Analytics 4 (`G-XXXXXXXXXX`). También editable desde CMS. | Navegador |
| `VITE_GTM_ID` | ID opcional de Google Tag Manager (`GTM-XXXXXXX`). También editable desde CMS. | Navegador |
| `VITE_META_PIXEL_ID` | ID numérico opcional de Meta Pixel. También editable desde CMS. | Navegador |
| `FUDO_BASE_URL` | URL base de Fudo Public API (por defecto `https://api.fu.do/v1alpha1`). | Solo Servidor |
| `FUDO_API_KEY` | API Key de Fudo Plan Pro. | Solo Servidor |
| `FUDO_API_SECRET` | API Secret de Fudo Plan Pro. | Solo Servidor |
| `ADMIN_EMAILS` | Opcional: correo del administrador único autorizado antes del primer inicio (si se deja vacío, el primer correo que ingresa queda bloqueado como admin único). | Solo Servidor |
| `APP_URL` | URL pública del sitio desplegado. | Servidor |

> **Importante de seguridad**: `FUDO_API_KEY`, `FUDO_API_SECRET` y credenciales de base de datos nunca deben llevar prefijo `VITE_` ni exponerse en el frontend.

---

## 4. Cómo Usar el CMS (Sin Tocar Código)

1. Antes del primer registro aparece el botón **CMS** arriba a la derecha. Una vez que el primer administrador inicia sesión con **Google**, queda registrado como **administrador único** en la tabla `users`:
   - **Nadie más puede registrarse ni ingresar al CMS** (cualquier otra cuenta recibe `403 Acceso denegado`).
   - El botón **CMS desaparece de la barra superior para todos los clientes** y solo vuelve a mostrarse cuando el administrador único tiene sesión iniciada.
   - Para volver a ingresar desde otro dispositivo o navegador, abrir directamente **`/admin`** o **`?win=admin`**.
2. Pestañas disponibles en el CMS:

### A. Fondo, Textos y Contacto
- **Logo circular PIPA**: pegá la URL del logo de Instagram o subí la imagen (`brand_logo_url`) para reemplazar el emblema circular simulado del centro.
- **Imagen única de fondo**: pegá una URL o subí la foto del local (`hero_bg_url`, hasta 3 MB) y guardá cambios.
- **Título e Historia Nosotros**: texto institucional del bar.
- **Horarios confirmados** y **WhatsApp** (solo números con código de país, ej: `5492475400000`).
- **Link tienda Fudo Pedidos**: URL hacia el menú/canal de pedidos oficial en Fudo.
- **Video Experiencia (URL MP4)**: video vertical u horizontal opcional para la ventana Experiencia.

### B. Carta & Precios
- Agregá productos manuales con nombre, categoría, precio ARS y descripción.
- Usá **Ocultar / Mostrar** (`isCustomerVisible`) para ocultar insumos internos o productos fuera de carta.
- Usá `+$500` para ajustes rápidos de precio o el ícono de tacho para eliminar.
- Si un producto se edita manualmente (`manualPriceOverride = true`), su precio y visibilidad local se respetan frente a futuras sincronizaciones de Fudo.

### C. Promociones y Eventos (Reglas de Publicación)
- **Configuración de publicación al público (interruptores separados)**:
  - `Publicar Promociones`: enciende o apaga globalmente la visibilidad de todas las promociones para clientes (`show_promos_public`).
  - `Publicar Eventos`: enciende o apaga globalmente la visibilidad de eventos para clientes (`show_events_public`).
- **Eventos (carga exclusiva desde CMS)**:
  - Todo evento requiere una **fecha obligatoria (`YYYY-MM-DD`)**.
  - Un evento solo aparece al público si cumple **las 3 condiciones juntas**:
    1. `Publicar Eventos` está en **PUBLICADO (ON)**.
    2. El evento individual está **AUTORIZADO (ON)**.
    3. La fecha del evento **no venció** según el calendario de Argentina (`America/Argentina/Buenos_Aires`). Apenas pasa la fecha, deja de mostrarse automáticamente al público.
- **Privacidad de estadísticas**: los totales de ventas y cantidades del día (`events_stats`) se muestran **únicamente en la pestaña interna `Fudo Sync & Medición`**, nunca al cliente.

### D. Fudo Sync & Medición
- Muestra internamente el resumen del día (`totalSalesToday`, `ordersCountToday`, producto más pedido).
- Botón **Sincronizar Fudo ahora** para ejecutar una sincronización manual bajo demanda (`POST /api/admin/sync-fudo`).
- Carga directa de IDs de **GA4**, **GTM** y **Meta Pixel** + monitor en vivo de eventos de conversión disparados durante la sesión.

---

## 5. Integración Fudo (Flujo Real de Pedidos y Fallback)

1. El servidor autentica contra `POST ${FUDO_AUTH_URL || 'https://auth.fu.do/api'}` (con fallback a `${FUDO_BASE_URL}/auth`) usando `FUDO_API_KEY` y `FUDO_API_SECRET`.
2. El token obtenido se almacena en caché en memoria con **renovación automática cada 24 horas** (o según `exp` del token).
3. Si las credenciales están configuradas en servidor, `server.ts` ejecuta `syncFudoNow()` automáticamente **cada 15 minutos**:
   - Sincroniza `/products` hacia la tabla `products` (mostrando automáticamente en la tienda web los productos activos de Fudo y ocultando ítems inactivos o `sellAlone = false`).
   - Sincroniza `/sales` hacia `sales` y consolida métricas internas en `events_stats`.
4. **Pedidos desde la web (sin redirección externa)**:
   - El cliente elige productos directamente desde PIPA (`Carta` o `Pedidos`) y al presionar **Listo / Pedir** envía `POST /api/public/orders`.
   - El backend valida precios desde PostgreSQL, guarda el pedido en `orders` y lo crea en Fudo vía `POST /sales` + `POST /items` (JSON:API) para que el administrador lo vea directamente en su panel de Fudo.
   - Si Fudo no está configurado o falla momentáneamente, el pedido queda registrado en PostgreSQL (`pending_fudo` / `fudo_error`) y puede reenviarse desde el CMS en un clic.
5. Si se migra el backend directamente a Supabase, usar `supabase/migrations/001_pipa_schema.sql` y desplegar `supabase/functions/sync-fudo/index.ts` programada con `pg_cron` (`*/15 * * * *`).

---

## 6. Medición y Eventos de Conversión Configurados

Todos los eventos se centralizan en `src/lib/analytics.ts` mediante `trackConversion(evento, detalle)` y se envían simultáneamente a:
- `window.dataLayer` (para **Google Tag Manager**)
- `window.gtag` (para **Google Analytics 4**)
- `window.fbq` (para **Meta Pixel**)

| Evento interno (`dataLayer` / `GA4`) | Evento Meta Pixel | Cuándo se dispara |
| :--- | :--- | :--- |
| `click_whatsapp` | `Contact` | Clic en el botón flotante de WhatsApp o botón WhatsApp en Ubicación y Contacto. |
| `click_como_llegar` | `FindLocation` | Clic en el botón flotante `Maps`, botón `Cómo llegar`, o primera interacción (zoom/arrastre/marcador) en el mapa interactivo. |
| `view_carta` | `ViewContent` | Al abrir o visualizar la ventana `Carta` con productos cargados. |
| `click_iniciar_pedido` | `InitiateCheckout` | Al confirmar un pedido desde el botón `Listo / Pedir` en `Pedidos`. |
| `form_submit` | `Lead` | Envío exitoso del formulario de consultas/reservas en `Ubicación y Contacto`. |

**Cómo probarlos:**
1. Abrí el sitio y navegá por `Carta`, `Pedidos`, tocá `Maps`, `WhatsApp` o enviá el formulario.
2. Abrí `CMS` -> `Fudo Sync & Medición` y revisá la sección **"Eventos de conversión registrados en esta sesión"** o usá el botón `Probar evento ahora`.
3. En GTM Preview / GA4 DebugView / Meta Pixel Helper verificá que lleguen con los IDs configurados.

---

## 7. API Endpoints (Backend Express)

### Rutas Públicas
- `GET /api/public/bootstrap`: devuelve `settings`, `products` (solo visibles para clientes), `promos` (filtrados por autorización global, estado activo y vigencia de fecha para eventos) y `adminRegistered`. **No expone** `events_stats` ni mensajes/pedidos.
- `POST /api/public/orders`: registra el pedido armado por el cliente en la página de PIPA, calcula totales desde SQL y lo envía a Fudo (`POST /sales` + `POST /items`). Protegido con honeypot y límite de frecuencia.
- `POST /api/public/contact`: guarda consultas del formulario. Incluye campo trampa *honeypot* (`website`) y límite de frecuencia (máx. 5 envíos cada 10 minutos por IP).

### Rutas Protegidas CMS (requieren `Authorization: Bearer <Firebase ID Token>` del administrador único)
- `GET /api/admin/session`: verifica si la sesión actual pertenece al administrador único.
- `GET /api/admin/overview`: configuración completa, todos los productos (incluidos internos), todas las promos/eventos, métricas internas (`stats`), pedidos web recientes y últimas consultas.
- `PUT /api/admin/settings`: actualiza textos, logo circular, fondo, WhatsApp, Fudo URL, IDs de medición y visibilidad pública de promos/eventos.
- `POST /api/admin/products`: crea o edita producto.
- `DELETE /api/admin/products/:id`: elimina producto.
- `POST /api/admin/promos`: crea o edita promoción o evento (valida formato `YYYY-MM-DD` obligatorio si `kind === 'event'`).
- `PATCH /api/admin/promos/:id/toggle`: activa/autoriza u oculta una promoción o evento.
- `DELETE /api/admin/promos/:id`: elimina una promoción o evento.
- `POST /api/admin/sync-fudo`: fuerza sincronización inmediata con Fudo.
- `POST /api/admin/orders/:id/sync-fudo`: reenvía un pedido web pendiente al sistema Fudo.

---

## 8. SEO, Seguridad y Despliegue

- **SEO por ventana**: `index.html` define Schema.org `BarOrPub` con dirección `Av. J. P. Tormey 580, Rojas, Buenos Aires`, y `updateWindowSeo()` actualiza `<title>` y `<meta name="description">` cada vez que cambia la ventana activa.
- **Sitemap y Robots**: editar el dominio final en `public/sitemap.xml` y `public/robots.txt` al conectar el dominio propio antes de dar de alta en Google Search Console.
- **Google Maps**: el mapa resuelve la dirección dinámica vía `Place.searchByText` (`@vis.gl/react-google-maps`) con marcador personalizado `#E59826`.
- **Comandos útiles**:
  - Desarrollo local: `npm run dev` (Express + Vite en puerto `3000`)
  - Compilación de producción: `npm run build`
  - Ejecución en producción: `npm start` (`tsx server.ts`)
  - Validación TypeScript: `npm run lint`
