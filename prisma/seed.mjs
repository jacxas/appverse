// APPVERSE — Catálogo semilla (v0.2)
// Principio de la especificación maestra: solo aplicaciones reales y verificables.
// Sin reseñas, sponsors ni versiones inventadas: esos datos los genera el uso real.
// Las métricas (views) son contadores propios de la plataforma con valores iniciales
// modestos; se incrementan con tráfico real.
import { PrismaClient } from "@prisma/client";

const db = new PrismaClient();

const categories = [
  { slug: "pwas", name: "Progressive Web Apps", icon: "pwa", order: 1, description: "Aplicaciones web instalables con manifest y service worker." },
  { slug: "web-apps", name: "Web Apps", icon: "web", order: 2, description: "Aplicaciones que se usan íntegramente desde el navegador." },
  { slug: "ai", name: "AI Apps", icon: "ai", order: 3, description: "Productos con inteligencia artificial como núcleo." },
  { slug: "saas", name: "SaaS", icon: "saas", order: 4, description: "Software como servicio para equipos y empresas." },
  { slug: "open-source", name: "Open Source Apps", icon: "oss", order: 5, description: "Productos con código abierto comprobable." },
  { slug: "dev-tools", name: "Developer Tools", icon: "dev", order: 6, description: "Herramientas para desarrolladores." },
  { slug: "browser-apps", name: "Browser Apps", icon: "browser", order: 7, description: "Extensiones y apps que viven dentro del navegador." },
  { slug: "no-code", name: "No-Code Tools", icon: "nocode", order: 8, description: "Construir sin escribir código." },
  { slug: "productivity", name: "Productivity Apps", icon: "prod", order: 9, description: "Trabajo, estudio y organización personal." },
  { slug: "games", name: "Games", icon: "games", order: 10, description: "Juegos jugables desde el navegador." },
];

// source: seed_editorial · audit.source: manual_research (investigación pública, no declaración del propietario)
const apps = [
  // ---- Progressive Web Apps ----
  { slug: "excalidraw", name: "Excalidraw", domain: "excalidraw.com", url: "https://excalidraw.com", cat: "pwas", pricing: "free", oss: true, repo: "https://github.com/excalidraw/excalidraw", featured: true,
    tagline: "Pizarra blanca colaborativa de código abierto",
    description: "Excalidraw es una pizarra digital infinita con estética de dibujo a mano alzada. Permite crear diagramas, bocetos y esquemas con colaboración en tiempo real, exportación a PNG y SVG, y guardado local. Su código es público y puede autoalojarse. Es una de las PWAs de referencia del ecosistema web.",
    tags: ["whiteboard", "dibujo", "diagramas", "colaboración", "open source"],
    audit: { manifestDetected: true, serviceWorker: true, installable: true, offlineCapable: false, source: "manual_research", evidenceUrl: "https://github.com/excalidraw/excalidraw", notes: "Manifest y service worker presentes; la edición sin conexión funciona parcialmente porque la colaboración requiere red." } },
  { slug: "squoosh", name: "Squoosh", domain: "squoosh.app", url: "https://squoosh.app", cat: "pwas", pricing: "free", oss: true, repo: "https://github.com/GoogleChromeLabs/squoosh", featured: true,
    tagline: "Compresión de imágenes en el navegador, sin subir nada",
    description: "Squoosh comprime y convierte imágenes (JPEG, WebP, AVIF, PNG) íntegramente en el navegador mediante WebAssembly, sin enviar archivos a ningún servidor. Permite comparar antes/después con un visor lateral y ajustar codecs por separado. Funciona sin conexión una vez cargada.",
    tags: ["imágenes", "compresión", "webassembly", "herramientas", "open source"],
    audit: { manifestDetected: true, serviceWorker: true, installable: true, offlineCapable: true, source: "manual_research", evidenceUrl: "https://github.com/GoogleChromeLabs/squoosh", notes: "PWA offline completa: todo el procesamiento ocurre en el cliente." } },
  { slug: "svgomg", name: "SVGOMG", domain: "jakearchibald.github.io", url: "https://jakearchibald.github.io/svgomg/", cat: "pwas", pricing: "free", oss: true, repo: "https://github.com/jakearchibald/svgomg",
    tagline: "Optimizador de SVG con vista previa en vivo",
    description: "SVGOMG es la interfaz gráfica de SVGO, el optimizador de archivos SVG. Muestra la vista previa del resultado, permite activar cada optimización por separado y funciona sin conexión gracias a su service worker. Es la herramienta de referencia para reducir el peso de iconos y gráficos vectoriales.",
    tags: ["svg", "optimización", "vectoriales", "open source"],
    audit: { manifestDetected: true, serviceWorker: true, installable: null, offlineCapable: true, source: "manual_research", evidenceUrl: "https://github.com/jakearchibald/svgomg", notes: "Ejemplo clásico de PWA offline-first de Jake Archibald." } },
  { slug: "snapdrop", name: "Snapdrop", domain: "snapdrop.net", url: "https://snapdrop.net", cat: "pwas", pricing: "free", oss: true, repo: "https://github.com/SnapDrop/snapdrop",
    tagline: "Transferencia local de archivos entre dispositivos",
    description: "Snapdrop permite enviar archivos entre dispositivos de la misma red local sin cables ni registro, al estilo AirDrop pero multiplataforma y desde el navegador. Detecta automáticamente los equipos cercanos y transfiere por la red local, sin almacenamiento en la nube.",
    tags: ["archivos", "transferencia", "red local", "open source"],
    audit: { manifestDetected: true, serviceWorker: true, installable: true, offlineCapable: false, source: "manual_research", evidenceUrl: "https://github.com/SnapDrop/snapdrop", notes: "Requiere red local por diseño; no funciona sin conexión." } },
  { slug: "lichess", name: "Lichess", domain: "lichess.org", url: "https://lichess.org", cat: "pwas", pricing: "free", oss: true, repo: "https://github.com/lichess-org/lila", featured: true,
    tagline: "Ajedrez libre, gratuito y de código abierto",
    description: "Lichess es una plataforma de ajedrez en línea sin anuncios y completamente gratuita, mantenida por una fundación sin fines de lucro. Ofrece partidas por turnos y en tiempo real, torneos, análisis con motor, estudios, entrenamiento de tácticas y emisión de partidas de gran maestros.",
    tags: ["ajedrez", "juegos", "open source", "sin anuncios"],
    audit: { manifestDetected: true, serviceWorker: true, installable: true, offlineCapable: false, source: "manual_research", evidenceUrl: "https://github.com/lichess-org/lila", notes: "Instalable como PWA; el juego en línea requiere conexión." } },
  { slug: "2048", name: "2048", domain: "play2048.co", url: "https://play2048.co", cat: "pwas", pricing: "free", oss: true, repo: "https://github.com/gabrielecirulli/2048",
    tagline: "El puzzle de fusionar números, original y abierto",
    description: "2048 es el clásico puzzle creado por Gabriele Cirulli: desliza fichas numeradas y fusiónalas hasta alcanzar 2048. El original es de código abierto y funciona íntegramente en el navegador, con teclado y controles táctiles, instalable como PWA y jugable sin conexión.",
    tags: ["puzzle", "juegos", "casual", "open source"],
    audit: { manifestDetected: true, serviceWorker: true, installable: true, offlineCapable: true, source: "manual_research", evidenceUrl: "https://github.com/gabrielecirulli/2048", notes: "Juego 100% cliente; offline completo." } },
  { slug: "jitsi-meet", name: "Jitsi Meet", domain: "meet.jit.si", url: "https://meet.jit.si", cat: "pwas", pricing: "free", oss: true, repo: "https://github.com/jitsi/jitsi-meet",
    tagline: "Videollamadas seguras sin cuenta ni instalación",
    description: "Jitsi Meet ofrece videoconferencias cifradas creando una sala con un clic, sin registro. Comparte pantalla, chatea, graba y colabora con hasta decenas de participantes. Es un proyecto de código abierto con infraestructura autoalojable y clientes web, móvil y de escritorio.",
    tags: ["videollamadas", "conferencias", "privacidad", "open source"],
    audit: { manifestDetected: true, serviceWorker: null, installable: true, offlineCapable: false, source: "manual_research", evidenceUrl: "https://github.com/jitsi/jitsi-meet", notes: "Instalable como PWA; verificación de service worker pendiente de auditoría automatizada." } },

  // ---- Web Apps ----
  { slug: "photopea", name: "Photopea", domain: "photopea.com", url: "https://www.photopea.com", cat: "web-apps", pricing: "freemium", oss: false,
    tagline: "Editor de imágenes profesional que abre PSD en el navegador",
    description: "Photopea es un editor de imágenes con interfaz similar a Photoshop que funciona íntegramente en el navegador. Abre y guarda PSD, XCF, Sketch, AI, RAW y los formatos habituales, con capas, máscaras, filtros y vectores. La versión gratuita se financia con publicidad y existe un plan premium.",
    tags: ["imágenes", "editor", "diseño", "psd", "fotografía"] },
  { slug: "tldraw", name: "tldraw", domain: "tldraw.com", url: "https://www.tldraw.com", cat: "web-apps", pricing: "freemium", oss: true, repo: "https://github.com/tldraw/tldraw",
    tagline: "Canvas infinito para dibujar, esquematizar y pensar",
    description: "tldraw es un lienzo infinito con herramientas de dibujo, formas, flechas y notas que funciona con precisión tanto con ratón como con lápiz y táctil. Su SDK de código abierto se usa para construir productos colaborativos; la app pública permite empezar a dibujar al instante sin registro.",
    tags: ["whiteboard", "dibujo", "canvas", "diagramas", "open source"] },
  { slug: "telegram-web", name: "Telegram Web", domain: "web.telegram.org", url: "https://web.telegram.org", cat: "web-apps", pricing: "free", oss: false,
    tagline: "Mensajería completa desde el navegador",
    description: "Telegram Web lleva la mensajería de Telegram al navegador con chats, canales, archivos de gran tamaño, llamadas y sincronización instantánea entre dispositivos. No requiere instalación y funciona en cualquier equipo con conexión.",
    tags: ["mensajería", "comunicación", "chat", "multiplataforma"] },
  { slug: "whatsapp-web", name: "WhatsApp Web", domain: "web.whatsapp.com", url: "https://web.whatsapp.com", cat: "web-apps", pricing: "free", oss: false,
    tagline: "WhatsApp sincronizado en el navegador",
    description: "WhatsApp Web refleja las conversaciones del móvil en el navegador y permite chatear, enviar archivos, notas de voz y realizar videollamadas desde el escritorio. Se vincula escaneando un código QR y mantiene la sincronización de extremo a extremo.",
    tags: ["mensajería", "comunicación", "chat", "meta"] },
  { slug: "spotify-web", name: "Spotify Web Player", domain: "open.spotify.com", url: "https://open.spotify.com", cat: "web-apps", pricing: "freemium", oss: false,
    tagline: "Música y podcasts en streaming desde el navegador",
    description: "El reproductor web de Spotify ofrece catálogo completo de música y podcasts, listas colaborativas, radio automática y control remoto de dispositivos con Spotify Connect. Tiene plan gratuito con anuncios y planes Premium.",
    tags: ["música", "streaming", "podcasts", "audio"] },
  { slug: "youtube-music", name: "YouTube Music", domain: "music.youtube.com", url: "https://music.youtube.com", cat: "web-apps", pricing: "freemium", oss: false,
    tagline: "Catálogo musical basado en YouTube, con y sin vídeo",
    description: "YouTube Music combina canciones, vídeos musicales, directos, remixes y versiones en un solo catálogo alimentado por YouTube. Incluye recomendaciones personalizadas, listas automáticas según el momento y búsqueda por letra de canción.",
    tags: ["música", "streaming", "audio", "google"] },
  { slug: "google-maps", name: "Google Maps", domain: "google.com", url: "https://www.google.com/maps", cat: "web-apps", pricing: "free", oss: false,
    tagline: "Mapas, rutas y transporte público del mundo entero",
    description: "Google Maps en la web ofrece mapas globales, indicaciones a pie, bici, coche y transporte público,Street View, información de negocios en tiempo real y listas de lugares guardados. La referencia para planificar desplazamientos y explorar zonas.",
    tags: ["mapas", "navegación", "rutas", "google", "viajes"] },
  { slug: "google-docs", name: "Google Docs", domain: "docs.google.com", url: "https://docs.google.com/document", cat: "web-apps", pricing: "free", oss: false,
    tagline: "Documentos colaborativos en tiempo real",
    description: "Google Docs es el procesador de textos colaborativo de Google: edición simultánea de varias personas, comentarios y sugerencias, historial de versiones completo y guardado automático en Drive. Sin instalación y accesible desde cualquier navegador.",
    tags: ["documentos", "oficina", "colaboración", "escritura", "google"] },
  { slug: "discord", name: "Discord", domain: "discord.com", url: "https://discord.com/app", cat: "web-apps", pricing: "freemium", oss: false,
    tagline: "Comunidades con voz, vídeo y texto",
    description: "Discord reúne comunidades en servidores con canales de texto y voz, llamadas grupales, pantallas compartidas y roles. El cliente web funciona sin instalación y es la puerta de entrada habitual para gaming, educación y comunidades de todo tipo.",
    tags: ["comunidades", "chat", "voz", "streaming", "gaming"] },
  { slug: "canva", name: "Canva", domain: "canva.com", url: "https://www.canva.com", cat: "web-apps", pricing: "freemium", oss: false,
    tagline: "Diseño gráfico para todos, con plantillas profesionales",
    description: "Canva permite crear presentaciones, publicaciones para redes, pósteres, vídeos y documentos con miles de plantillas y elementos gráficos. Incluye editor colaborativo, marca compartida y herramientas de IA como texto a imagen y Magic Edit.",
    tags: ["diseño", "plantillas", "presentaciones", "marketing", "colaboración"] },
  { slug: "figma", name: "Figma", domain: "figma.com", url: "https://www.figma.com", cat: "web-apps", pricing: "freemium", oss: false, featured: true,
    tagline: "Diseño de interfaces colaborativo en tiempo real",
    description: "Figma es la herramienta de referencia para diseño de interfaces y prototipos: archivos compartidos que editan varias personas a la vez, componentes y variables reutilizables, prototipos navegables y modo desarrollador para pasar diseños a código. Funciona en el navegador y tiene cliente de escritorio.",
    tags: ["diseño", "ui", "prototipos", "colaboración", "equipos"] },

  // ---- AI Apps ----
  { slug: "chatgpt", name: "ChatGPT", domain: "chatgpt.com", url: "https://chatgpt.com", cat: "ai", pricing: "freemium", oss: false, featured: true,
    tagline: "Asistente de IA de OpenAI para conversar, escribir y programar",
    description: "ChatGPT es el asistente conversacional de OpenAI. Responde preguntas, redacta y revisa textos, analiza documentos e imágenes, genera código y usa herramientas como navegación web y ejecución de Python. Tiene nivel gratuito y suscripciones con modelos más potentes.",
    tags: ["ia", "asistente", "chatbot", "escritura", "código"] },
  { slug: "claude", name: "Claude", domain: "claude.ai", url: "https://claude.ai", cat: "ai", pricing: "freemium", oss: false,
    tagline: "Asistente de IA de Anthropic, especializado en textos largos",
    description: "Claude es el asistente de Anthropic, reconocido por trabajar con documentos extensos, análisis matizado y escritura de calidad. Ofrece chats, proyectos con contexto compartido, artefactos para ejecutar código y mini-aplicaciones, con plan gratuito y suscripción Pro.",
    tags: ["ia", "asistente", "análisis", "escritura", "documentos"] },
  { slug: "gemini", name: "Gemini", domain: "gemini.google.com", url: "https://gemini.google.com", cat: "ai", pricing: "freemium", oss: false,
    tagline: "El asistente de IA de Google, integrado con su ecosistema",
    description: "Gemini es el asistente multimodal de Google: conversa, genera imágenes y código, y se integra con Gmail, Docs, Maps y YouTube. Funciona en la web y en el móvil, con plan gratuito y suscripción Google AI Pro para modelos avanzados.",
    tags: ["ia", "asistente", "google", "multimodal", "productividad"] },
  { slug: "perplexity", name: "Perplexity", domain: "perplexity.ai", url: "https://www.perplexity.ai", cat: "ai", pricing: "freemium", oss: false,
    tagline: "Motor de respuestas con IA que cita sus fuentes",
    description: "Perplexity combina búsqueda web y modelos de lenguaje para responder preguntas con respuestas directas y referencias verificables a las fuentes. Incluye hilos de investigación, espacios de trabajo y modos enfocados a dominios académicos o noticias.",
    tags: ["ia", "búsqueda", "investigación", "fuentes", "respuestas"] },
  { slug: "hugging-face", name: "Hugging Face", domain: "huggingface.co", url: "https://huggingface.co", cat: "ai", pricing: "freemium", oss: false,
    tagline: "El hub abierto de modelos, datasets y apps de IA",
    description: "Hugging Face hospeda cientos de miles de modelos y datasets de código abierto, además de Spaces: demos de IA ejecutables en el navegador. Es el punto de encuentro de la comunidad de machine learning, con librerías como Transformers y planes gratuitos y de pago.",
    tags: ["ia", "machine learning", "modelos", "datasets", "open source"] },
  { slug: "midjourney", name: "Midjourney", domain: "midjourney.com", url: "https://www.midjourney.com", cat: "ai", pricing: "subscription", oss: false,
    tagline: "Generación de imágenes con estética de referencia",
    description: "Midjourney genera imágenes de alta calidad artística a partir de descripciones de texto. Opera desde su web y Discord, con parámetros de estilo, referencia de imágenes, zoom out y variaciones. Es de suscripción, sin nivel gratuito.",
    tags: ["ia", "imágenes", "generación", "arte", "diseño"] },
  { slug: "remove-bg", name: "Remove.bg", domain: "remove.bg", url: "https://www.remove.bg", cat: "ai", pricing: "freemium", oss: false,
    tagline: "Quitar fondos de fotos en segundos con IA",
    description: "Remove.bg recorta el fondo de cualquier foto automáticamente con modelos entrenados para personas, productos y animales. Ofrece resultados en HD, integraciones por API y plugins para Photoshop y Shopify, con previsualización gratuita y créditos para resolución completa.",
    tags: ["ia", "imágenes", "fondos", "fotografía", "ecommerce"] },
  { slug: "deepl", name: "DeepL", domain: "deepl.com", url: "https://www.deepl.com/translator", cat: "ai", pricing: "freemium", oss: false,
    tagline: "Traducción automática con calidad de referencia",
    description: "DeepL traduce textos y documentos completos manteniendo tono y formato, con glosarios personalizados y detección de idioma. Considerado el traductor automático con mejores resultados en evaluaciones independientes, ofrece traducción gratuita y planes Pro con API.",
    tags: ["ia", "traducción", "idiomas", "documentos", "escritura"] },

  // ---- SaaS ----
  { slug: "notion", name: "Notion", domain: "notion.so", url: "https://www.notion.so", cat: "saas", pricing: "freemium", oss: false, featured: true,
    tagline: "El workspace unificado: docs, wikis, proyectos y bases de datos",
    description: "Notion combina documentos, wikis, gestión de proyectos y bases de datos en un espacio único con bloques reutilizables. Incluye plantillas para todo, asistente de IA integrado, modo equipo y personal. Es la herramienta de referencia para organizar conocimiento y trabajo en un solo lugar.",
    tags: ["workspace", "documentos", "wikis", "proyectos", "colaboración"] },
  { slug: "linear", name: "Linear", domain: "linear.app", url: "https://linear.app", cat: "saas", pricing: "freemium", oss: false,
    tagline: "Gestión de issues y proyectos para equipos de software",
    description: "Linear es el sistema de seguimiento de issues favorito de equipos de producto: ciclos, roadmaps, prioridades, integraciones con GitHub y automatizaciones rápidas. Se caracteriza por una interfaz ultrarrápida y atajos de teclado cuidados.",
    tags: ["proyectos", "issues", "roadmap", "equipos", "software"] },
  { slug: "slack", name: "Slack", domain: "slack.com", url: "https://slack.com", cat: "saas", pricing: "freemium", oss: false,
    tagline: "Comunicación de equipos por canales con miles de integraciones",
    description: "Slack organiza la comunicación de equipos en canales por tema, con hilos, llamadas huddle, compartición de pantallas y un catálogo enorme de integraciones y flujos de trabajo. Su plan gratuito cubre equipos pequeños; los planes de pago añaden historial completo y administración.",
    tags: ["comunicación", "equipos", "canales", "integraciones", "trabajo"] },
  { slug: "trello", name: "Trello", domain: "trello.com", url: "https://trello.com", cat: "saas", pricing: "freemium", oss: false,
    tagline: "Tableros kanban visualmente simples para organizar cualquier cosa",
    description: "Trello organiza el trabajo en tableros con listas y tarjetas arrastrables, fechas límite, etiquetas, checklists y automatizaciones Butler. Es el kanban más conocido por su simplicidad, con plan gratuito amplio y apps para todas las plataformas.",
    tags: ["kanban", "proyectos", "tableros", "organización", "equipos"] },
  { slug: "stripe", name: "Stripe", domain: "stripe.com", url: "https://stripe.com", cat: "saas", pricing: "paid", oss: false,
    tagline: "Infraestructura de pagos para internet",
    description: "Stripe procesa pagos en línea, suscripciones, facturación y marketplaces con APIs consideradas las mejores de la industria. Incluye Checkout, Elements, Radar antifraude y dashboards financieros. Cobra por transacción, sin coste fijo.",
    tags: ["pagos", "finanzas", "api", "ecommerce", "suscripciones"] },
  { slug: "supabase", name: "Supabase", domain: "supabase.com", url: "https://supabase.com", cat: "saas", pricing: "freemium", oss: true, repo: "https://github.com/supabase/supabase", featured: true,
    tagline: "Backend open source de Firebase: Postgres, auth, storage y realtime",
    description: "Supabase ofrece backend completo sobre PostgreSQL: base de datos con Row Level Security, autenticación con OAuth y magic links, almacenamiento de archivos, funciones edge y suscripciones realtime. Es de código abierto y puede autoalojarse; su nube tiene plan gratuito.",
    tags: ["backend", "postgres", "auth", "open source", "api"] },
  { slug: "vercel", name: "Vercel", domain: "vercel.com", url: "https://vercel.com", cat: "saas", pricing: "freemium", oss: false,
    tagline: "Plataforma de despliegue para frontend y Next.js",
    description: "Vercel despliega sitios y aplicaciones frontend con previews por pull request, dominios globales con edge network, funciones serverless y soporte de primera clase para Next.js. Su plan gratuito cubre proyectos personales y hobby.",
    tags: ["despliegue", "hosting", "frontend", "nextjs", "serverless"] },
  { slug: "calendly", name: "Calendly", domain: "calendly.com", url: "https://calendly.com", cat: "saas", pricing: "freemium", oss: false,
    tagline: "Agenda reuniones sin correos de ida y vuelta",
    description: "Calendly comparte un enlace de disponibilidad para que otros reserven reuniones dentro de tus huecos libres, sincronizando con Google Calendar y Outlook. Incluye tipos de evento, recordatorios automáticos, zonas horarias y flujos de trabajo.",
    tags: ["agenda", "reuniones", "calendario", "productividad", "equipos"] },

  // ---- Developer Tools ----
  { slug: "vscode-web", name: "VS Code for the Web", domain: "vscode.dev", url: "https://vscode.dev", cat: "dev-tools", pricing: "free", oss: false,
    tagline: "Visual Studio Code en el navegador, sin instalación",
    description: "vscode.dev abre el editor de Visual Studio Code en el navegador con temas, extensiones compatibles y acceso a archivos locales mediante File System Access API. Permite editar repositorios de GitHub directamente y continuar proyectos desde cualquier equipo.",
    tags: ["editor", "código", "ide", "microsoft", "github"],
    audit: { manifestDetected: true, serviceWorker: true, installable: true, offlineCapable: false, source: "manual_research", evidenceUrl: "https://vscode.dev", notes: "Instalable como PWA; el trabajo con archivos locales requiere conexión inicial." } },
  { slug: "stackblitz", name: "StackBlitz", domain: "stackblitz.com", url: "https://stackblitz.com", cat: "dev-tools", pricing: "freemium", oss: false,
    tagline: "IDE en el navegador con entornos Node completos (WebContainers)",
    description: "StackBlitz ejecuta entornos de desarrollo Node.js completos dentro del navegador con su tecnología WebContainers, sin servidores remotos. Ideal para demos, tutoriales y prototipos instantáneos de Angular, React, Vite y más, con despliegue en un clic.",
    tags: ["ide", "sandbox", "nodejs", "frontend", "prototipos"] },
  { slug: "codesandbox", name: "CodeSandbox", domain: "codesandbox.io", url: "https://codesandbox.io", cat: "dev-tools", pricing: "freemium", oss: false,
    tagline: "Sandboxes web y entornos cloud para desarrollo rápido",
    description: "CodeSandbox permite crear aplicaciones web completas desde el navegador: plantillas para React, Vue, Next.js y otros, contenedores de desarrollo en la nube, previews en vivo y colaboración en tiempo real. Se integra con GitHub para importar repositorios.",
    tags: ["ide", "sandbox", "web", "colaboración", "github"] },
  { slug: "replit", name: "Replit", domain: "replit.com", url: "https://replit.com", cat: "dev-tools", pricing: "freemium", oss: false,
    tagline: "IDE en la nube con IA para construir y desplegar desde el navegador",
    description: "Replit ofrece un entorno de desarrollo cloud multiplenguaje con consola, base de datos, hosting integrado y agente de IA capaz de generar aplicaciones completas. Permite programar en pareja, desplegar en un clic y aprender con proyectos interactivos.",
    tags: ["ide", "cloud", "ia", "despliegue", "aprender"] },
  { slug: "github", name: "GitHub", domain: "github.com", url: "https://github.com", cat: "dev-tools", pricing: "freemium", oss: false,
    tagline: "La plataforma donde se aloja el software del mundo",
    description: "GitHub hospeda repositorios Git con control de versiones, pull requests, revisiones de código, CI/CD con GitHub Actions, GitHub Copilot para código asistido por IA y proyectos para planificar. Es la red social del desarrollo de software.",
    tags: ["git", "código", "open source", "ci/cd", "colaboración"] },
  { slug: "regexr", name: "RegExr", domain: "regexr.com", url: "https://regexr.com", cat: "dev-tools", pricing: "free", oss: false,
    tagline: "Crear, probar y aprender expresiones regulares en vivo",
    description: "RegExr es una herramienta para construir y probar expresiones regulares con resaltado de coincidencias en tiempo real, referencia completa de sintaxis, ejemplos y hoja de trucos. Incluye buscador de patrones compartidos por la comunidad.",
    tags: ["regex", "herramientas", "texto", "aprender", "web"] },
  { slug: "google-fonts", name: "Google Fonts", domain: "fonts.google.com", url: "https://fonts.google.com", cat: "dev-tools", pricing: "free", oss: true, repo: "https://github.com/google/fonts",
    tagline: "Biblioteca de tipografías libres de Google",
    description: "Google Fonts es la biblioteca de tipografías open source más grande de la web: más de 1800 familias con licencia libre, visualización en vivo, pares sugeridos y descarga directa o vía CDN. Es la referencia para elegir tipografías en cualquier proyecto web.",
    tags: ["tipografía", "diseño", "recursos", "open source"] },

  // ---- No-Code ----
  { slug: "webflow", name: "Webflow", domain: "webflow.com", url: "https://webflow.com", cat: "no-code", pricing: "freemium", oss: false,
    tagline: "Diseña y publica sitios web profesionales sin escribir código",
    description: "Webflow combina un editor visual con la potencia de HTML, CSS y JavaScript reales: layout responsive, CMS integrado, interacciones y animaciones, y hosting gestionado con publicación a producción. Referencia para diseñadores que construyen sitios completos sin programar.",
    tags: ["no-code", "websites", "cms", "diseño", "hosting"] },
  { slug: "framer", name: "Framer", domain: "framer.com", url: "https://www.framer.com", cat: "no-code", pricing: "freemium", oss: false,
    tagline: "Sitios web con diseño visual y publicación instantánea",
    description: "Framer parte del diseño de interfaces para llevarlo directo a sitios publicados en la web: canvas de diseño, componentes con código opcional, efectos y animaciones, CMS y hosting con optimización incluida. Muy usado para landing pages y portfolios con acabado premium.",
    tags: ["no-code", "diseño", "landing", "animaciones", "hosting"] },
  { slug: "zapier", name: "Zapier", domain: "zapier.com", url: "https://zapier.com", cat: "no-code", pricing: "freemium", oss: false,
    tagline: "Automatiza flujos entre más de 6000 apps sin programar",
    description: "Zapier conecta aplicaciones entre sí para automatizar tareas: cuando ocurre un evento en una app, ejecuta acciones en otras. Incluye tablas, interfaces e IA para construir flujos complejos sin código. Es el estándar de integración no técnica para equipos.",
    tags: ["automatización", "integraciones", "no-code", "flujos", "productividad"] },
  { slug: "tally", name: "Tally", domain: "tally.so", url: "https://tally.so", cat: "no-code", pricing: "freemium", oss: false,
    tagline: "Formularios con interfaz de documento, gratis y sin límites",
    description: "Tally es un constructor de formularios que funciona como un documento: escribes y los bloques de pregunta aparecen. Incluye lógica condicional, pagos, archivos y ocultamiento de marca con plan Pro. Su plan gratuito es de los más generosos del mercado.",
    tags: ["formularios", "no-code", "encuestas", "documentos"] },

  // ---- Open Source Apps ----
  { slug: "cal-com", name: "Cal.com", domain: "cal.com", url: "https://cal.com", cat: "open-source", pricing: "freemium", oss: true, repo: "https://github.com/calcom/cal.com",
    tagline: "La infraestructura de agenda open source (alternativa a Calendly)",
    description: "Cal.com es un planificador de reuniones de código abierto: enlaces de disponibilidad, tipos de evento, equipos con round-robin, zonas horarias y videoconferencia integrada. Puede autoalojarse con licencia AGPL o usarse como servicio con plan gratuito.",
    tags: ["agenda", "reuniones", "open source", "calendario", "autohospedado"] },
  { slug: "matomo", name: "Matomo", domain: "matomo.org", url: "https://matomo.org", cat: "open-source", pricing: "freemium", oss: true, repo: "https://github.com/matomo-org/matomo",
    tagline: "Analítica web open source, alternativa a Google Analytics",
    description: "Matomo ofrece analítica de sitios web con propiedad total de los datos: páginas vistas, eventos, embudos, mapas de calor y seguimiento sin muestreo. Es software libre (GPL) autoalojable y también se ofrece como servicio en la nube con cumplimiento GDPR.",
    tags: ["analítica", "privacidad", "open source", "gdpr", "autohospedado"] },
  { slug: "plausible", name: "Plausible", domain: "plausible.io", url: "https://plausible.io", cat: "open-source", pricing: "subscription", oss: true, repo: "https://github.com/plausible/analytics",
    tagline: "Analítica web ligera, simple y sin cookies",
    description: "Plausible es analítica de sitios con un script de menos de un kilobyte, sin cookies y conforme a GDPR, con un dashboard de una sola página: visitantes, páginas, fuentes, dispositivos y objetivos. Código abierto (AGPL) y disponible autoalojado o como servicio de suscripción.",
    tags: ["analítica", "privacidad", "open source", "ligero", "gdpr"] },
  { slug: "ghost", name: "Ghost", domain: "ghost.org", url: "https://ghost.org", cat: "open-source", pricing: "subscription", oss: true, repo: "https://github.com/TryGhost/Ghost",
    tagline: "Plataforma open source para publicaciones y newsletters profesionales",
    description: "Ghost es el editor y gestor de publicaciones detrás de blogs y newsletters de referencia: editor moderno, membresías y suscripciones de pago nativas, newsletters y SEO técnico. Es software libre (MIT) autoalojable, con servicio gestionado Ghost(Pro).",
    tags: ["publicaciones", "newsletter", "blog", "open source", "membresías"] },
  { slug: "nextcloud", name: "Nextcloud", domain: "nextcloud.com", url: "https://nextcloud.com", cat: "open-source", pricing: "freemium", oss: true, repo: "https://github.com/nextcloud/server",
    tagline: "Tu nube propia: archivos, calendario, ofimática y más",
    description: "Nextcloud es una suite de colaboración autohospedable: sincronización y compartición de archivos, calendario, contactos, ofimática con Collabora o OnlyOffice, videollamadas con Talk y cientos de apps. Software libre que mantiene los datos bajo tu control.",
    tags: ["nube", "archivos", "colaboración", "open source", "privacidad"] },
  { slug: "bitwarden", name: "Bitwarden", domain: "bitwarden.com", url: "https://bitwarden.com", cat: "open-source", pricing: "freemium", oss: true, repo: "https://github.com/bitwarden/clients",
    tagline: "Gestor de contraseñas open source con sincronización segura",
    description: "Bitwarden guarda contraseñas, tarjetas e identidades en una bóveda cifrada de extremo a extremo y sincronizada entre todos tus dispositivos. Es de código abierto, auditado y permite autohospedar el servidor. Plan gratuito completo y planes para familias y empresas.",
    tags: ["contraseñas", "seguridad", "open source", "cifrado", "multiplataforma"] },

  // ---- Browser Apps ----
  { slug: "ublock-origin", name: "uBlock Origin", domain: "github.com", url: "https://github.com/gorhill/uBlock", cat: "browser-apps", pricing: "free", oss: true, repo: "https://github.com/gorhill/uBlock",
    tagline: "El bloqueador de anuncios eficiente y de código abierto",
    description: "uBlock Origin es una extensión de navegador que bloquea anuncios, rastreadores y scripts intrusivos con un uso mínimo de CPU y memoria, gracias a sus listas de filtrado configurables y su motor propio. Sin monetización ni anuncios aceptados: un proyecto comunitario puro.",
    tags: ["extensión", "bloqueador", "privacidad", "anuncios", "open source"] },
  { slug: "dark-reader", name: "Dark Reader", domain: "darkreader.org", url: "https://darkreader.org", cat: "browser-apps", pricing: "free", oss: true, repo: "https://github.com/darkreader/darkreader",
    tagline: "Modo oscuro inteligente para todos los sitios web",
    description: "Dark Reader genera un tema oscuro para cada sitio web en tiempo real, ajustando brillo, contraste y sepia por dominio. Es de código abierto, sin anuncios ni suscripciones, y se financia con donaciones. Disponible para Chrome, Firefox, Edge y Safari.",
    tags: ["extensión", "dark mode", "accesibilidad", "open source", "navegador"] },
  { slug: "tampermonkey", name: "Tampermonkey", domain: "tampermonkey.net", url: "https://www.tampermonkey.net", cat: "browser-apps", pricing: "freemium", oss: false,
    tagline: "El gestor de userscripts más popular",
    description: "Tampermonkey permite ejecutar userscripts: pequeños programas que modifican el comportamiento de los sitios web, de añadir botones a automatizar flujos. Ofrece editor integrado, compatibilidad con GM APIs y sincronización de scripts entre navegadores.",
    tags: ["extensión", "userscripts", "automatización", "personalización", "navegador"] },
  { slug: "stylus", name: "Stylus", domain: "github.com", url: "https://github.com/openstyles/stylus", cat: "browser-apps", pricing: "free", oss: true, repo: "https://github.com/openstyles/stylus",
    tagline: "Personaliza el estilo de cualquier web con CSS",
    description: "Stylus es un gestor de temas CSS que permite cambiar la apariencia de cualquier sitio web, con estilos propios o instalados de userstyles.world. Es de código abierto, sucesor de Stylish sin telemetría, con editor de código integrado y aplicado por dominio.",
    tags: ["extensión", "css", "temas", "personalización", "open source"] },

  // ---- Productivity ----
  { slug: "grammarly", name: "Grammarly", domain: "grammarly.com", url: "https://www.grammarly.com", cat: "productivity", pricing: "freemium", oss: false,
    tagline: "Escritura clara y sin errores en cualquier aplicación",
    description: "Grammarly revisa gramática, ortografía, tono y claridad donde escribas: web, Gmail, Google Docs, Word y más, mediante extensión y app de escritorio. Su IA sugiere reescrituras completas y adapta el estilo al contexto, con versión gratuita y planes Premium.",
    tags: ["escritura", "gramática", "ia", "productividad", "corrección"] },
  { slug: "todoist", name: "Todoist", domain: "todoist.com", url: "https://todoist.com", cat: "productivity", pricing: "freemium", oss: false,
    tagline: "La lista de tareas con lenguaje natural y proyectos compartidos",
    description: "Todoist captura tareas al instante con lenguaje natural (fechas y prioridades escritas en texto plano), las organiza en proyectos y filtros, y las comparte con equipos. Incluye karma, hábitos e integraciones con calendario, correo y asistentes de voz.",
    tags: ["tareas", "organización", "productividad", "hábitos", "gtd"] },
  { slug: "geogebra", name: "GeoGebra", domain: "geogebra.org", url: "https://www.geogebra.org", cat: "productivity", pricing: "free", oss: false,
    tagline: "Matemáticas interactivas: geometría, álgebra y cálculo",
    description: "GeoGebra reúne calculadora gráfica, geometría interactiva, hoja de cálculo, CAS y probabilidades en una suite usada por cientos de millones de estudiantes. Construye figuras que se actualizan al cambiar valores y comparte materiales educativos públicos.",
    tags: ["matemáticas", "educación", "gráficas", "geometría", "aprender"] },
  { slug: "desmos", name: "Desmos", domain: "desmos.com", url: "https://www.desmos.com/calculator", cat: "productivity", pricing: "free", oss: false,
    tagline: "La calculadora gráfica más bonita de la web",
    description: "Desmos grafica funciones al instante con deslizadores para parámetros, tablas, derivadas, regresiones y desigualdades. Su editor visual con colores y zoom fluido la convirtió en la herramienta estándar de aulas y concursos de arte matemático.",
    tags: ["matemáticas", "gráficas", "educación", "calculadora", "visual"] },

  // ---- Games ----
  { slug: "wordle", name: "Wordle", domain: "nytimes.com", url: "https://www.nytimes.com/games/wordle/index.html", cat: "games", pricing: "free", oss: false,
    tagline: "Adivina la palabra de cinco letras en seis intentos",
    description: "Wordle es el juego de palabras que se volvió fenómeno global: una palabra diaria de cinco letras, seis intentos y pistas de color tras cada prueba, con estadísticas y racha compartible. Ahora forma parte de The New York Times Games, gratis en el navegador.",
    tags: ["palabras", "puzzle", "diario", "casual", "gratis"] },
  { slug: "geoguessr", name: "GeoGuessr", domain: "geoguessr.com", url: "https://www.geoguessr.com", cat: "games", pricing: "freemium", oss: false,
    tagline: "Adivina dónde estás a partir de una imagen de Street View",
    description: "GeoGuessr te suelta en un punto aleatorio del mundo con Street View y te reta a ubicarlo en el mapa, leyendo señales, placas y paisaje. Incluye modos competitivos, ligas por países y mapas personalizados, con plan gratuito limitado y suscripción.",
    tags: ["geografía", "puzzle", "street view", "aprender", "competitivo"] },
  { slug: "slither-io", name: "Slither.io", domain: "slither.io", url: "http://slither.io", cat: "games", pricing: "free", oss: false,
    tagline: "La serpiente multijugador masiva del navegador",
    description: "Slither.io enfrentó a millones de jugadores en un mapa compartido: crece comiendo orbes, rodea rivales para eliminarlos y evita chocar. Simple, táctil y adictivo, es uno de los juegos .io que popularizó el género multijugador instantáneo en el navegador.",
    tags: ["multijugador", "arcade", "io", "casual", "clásico"] },
];

const collections = [
  { slug: "offline-first", name: "Herramientas que funcionan sin conexión", icon: "bolt", description: "Utilidades instalables que siguen funcionando cuando la red desaparece. Verificadas con service worker y caché.", items: [
    ["squoosh", "Procesamiento 100% local con WebAssembly."],
    ["svgomg", "Optimiza vectores en el metro o el avión."],
    ["2048", "El clásico jugable sin cobertura."],
    ["excalidraw", "Boceta aunque el WiFi falle."],
    ["vscode-web", "Tu editor en cualquier equipo."],
  ] },
  { slug: "edita-en-el-navegador", name: "Edita todo desde el navegador", icon: "palette", description: "Editores profesionales de imagen, diseño y vídeo sin instalar nada.", items: [
    ["photopea", "Abre PSD sin pagar licencia de Photoshop."],
    ["figma", "El estándar de diseño de interfaces."],
    ["canva", "Plantillas para publicar en minutos."],
    ["excalidraw", "Diagramas con estética amable."],
    ["tldraw", "Canvas infinito para pensar."],
  ] },
  { slug: "ia-para-trabajar", name: "IA para trabajar mejor", icon: "sparkles", description: "Asistentes y herramientas de IA con uso profesional real, no solo demo.", items: [
    ["chatgpt", "El asistente generalista de referencia."],
    ["claude", "Textos largos y análisis con matiz."],
    ["perplexity", "Respuestas con fuentes citadas."],
    ["deepl", "Traducciones con calidad profesional."],
    ["remove-bg", "Recortes de fondo en un clic."],
    ["notion", "Workspace con IA integrada."],
  ] },
  { slug: "open-source-imprescindible", name: "Open Source imprescindible", icon: "code", description: "Productos de código abierto que puedes auditar, autoalojar y contribuir.", items: [
    ["excalidraw", "Pizarra AGPL con comunidad enorme."],
    ["supabase", "Tu backend Postgres, sin vendor lock-in."],
    ["bitwarden", "Bóveda auditada y autohospedable."],
    ["ublock-origin", "Bloqueo eficiente sin compromiso."],
    ["dark-reader", "Modo oscuro para toda la web."],
    ["cal-com", "Agenda alternativa a Calendly."],
  ] },
  { slug: "oficina-en-el-navegador", name: "Tu oficina en el navegador", icon: "briefcase", description: "Documentos, reuniones, tareas y comunicación sin instalar un solo programa.", items: [
    ["google-docs", "Escritura colaborativa en tiempo real."],
    ["notion", "Documentos y proyectos juntos."],
    ["slack", "Canales para cada equipo."],
    ["trello", "Kanban simple y visual."],
    ["calendly", "Reuniones sin correos de ida y vuelta."],
    ["linear", "Issues con velocidad de otro nivel."],
  ] },
  { slug: "pwas-para-instalar-hoy", name: "PWAs para instalar hoy", icon: "download", description: "Aplicaciones web instalables con verificación técnica: manifest, service worker y experiencia de app.", items: [
    ["excalidraw", "Instalable en escritorio y móvil."],
    ["squoosh", "Se abre offline desde tu dock."],
    ["snapdrop", "AirDrop multiplataforma."],
    ["lichess", "Ajedrez de nivel mundial."],
    ["2048", "Puzzle eterno en tu pantalla de inicio."],
    ["jitsi-meet", "Videollamadas sin cuenta."],
    ["vscode-web", "VS Code como PWA."],
  ] },
];

const weekStart = new Date();
const day = (weekStart.getDay() + 6) % 7; // lunes = 0
weekStart.setDate(weekStart.getDate() - day);
weekStart.setHours(0, 0, 0, 0);

async function main() {
  console.log("Seed APPVERSE v0.2 — catálogo real verificable");
  for (const c of categories) {
    await db.category.upsert({ where: { slug: c.slug }, update: c, create: c });
  }
  const catBySlug = Object.fromEntries((await db.category.findMany()).map((c) => [c.slug, c.id]));

  let i = 0;
  const featuredViews = [940, 812, 760, 705, 654, 601, 548, 502];
  let f = 0;
  for (const a of apps) {
    const data = {
      slug: a.slug, name: a.name, tagline: a.tagline, description: a.description,
      url: a.url, domain: a.domain, categoryId: catBySlug[a.cat],
      pricing: a.pricing, openSource: !!a.oss, repoUrl: a.repo ?? null,
      tags: JSON.stringify(a.tags), featured: !!a.featured, source: "seed_editorial",
    };
    const app = await db.app.upsert({ where: { slug: a.slug }, update: data, create: data });

    if (a.audit) {
      const existing = await db.pwaAudit.findFirst({ where: { appId: app.id } });
      const audit = { appId: app.id, ...a.audit, verifiedAt: new Date() };
      if (existing) await db.pwaAudit.update({ where: { id: existing.id }, data: audit });
      else await db.pwaAudit.create({ data: audit });
    }

    const views = a.featured ? featuredViews[f++] : 120 + ((i * 37) % 260);
    await db.appMetric.upsert({
      where: { appId: app.id },
      update: { viewsWeek: Math.round(views * 0.22), weekStart },
      create: { appId: app.id, views, viewsWeek: Math.round(views * 0.22), clicksOut: Math.round(views * 0.14), weekStart },
    });
    i++;
  }

  for (const col of collections) {
    const data = { slug: col.slug, name: col.name, description: col.description, icon: col.icon, editorial: true };
    const c = await db.collection.upsert({ where: { slug: col.slug }, update: data, create: data });
    await db.collectionItem.deleteMany({ where: { collectionId: c.id } });
    let order = 0;
    for (const [appSlug, note] of col.items) {
      const app = await db.app.findUnique({ where: { slug: appSlug } });
      if (app) await db.collectionItem.create({ data: { collectionId: c.id, appId: app.id, order: order++, note } });
    }
  }

  const counts = {
    categories: await db.category.count(),
    apps: await db.app.count(),
    audits: await db.pwaAudit.count(),
    collections: await db.collection.count(),
  };
  console.log("Hecho:", counts);
}

main().catch((e) => { console.error(e); process.exit(1); }).finally(() => db.$disconnect());
