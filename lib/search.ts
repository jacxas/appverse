// APPVERSE — Smart Discovery (v0.2)
// Motor de descubrimiento: parses de intención en español e inglés sobre el catálogo.
// v0.2: reglas deterministas y auditables. v0.3 (fase 6): embeddings semánticos —
// esta capa queda encapsulada para poder sustituir la implementación sin cambiar contratos.

export type ParsedQuery = {
  raw: string;
  term: string; // término de texto libre derivado
  mode: "alternatives" | "intent" | "text";
  targetName?: string; // para mode "alternatives"
  intentTags?: string[];
  intentCategories?: string[];
  label?: string; // etiqueta visible del intent (ej. "editar imágenes")
};

// Intenciones de necesidad: ES + EN → tags del catálogo
const NEED_MAP: { label: string; keys: string[]; tags: string[]; categories?: string[] }[] = [
  { label: "editar imágenes", keys: ["editar imagen", "editar imagenes", "editar fotos", "photo editor", "edit images", "retocar fotos", "editor de fotos"], tags: ["imágenes", "editor"] },
  { label: "diseñar y hacer gráficos", keys: ["disenar", "diseño gráfico", "diseno grafico", "graficos", "design", "hacer posters", "plantillas"], tags: ["diseño"] },
  { label: "dibujar y diagramar", keys: ["dibujar", "diagramas", "pizarra", "whiteboard", "bocetos", "sketch", "draw"], tags: ["whiteboard", "dibujo", "diagramas"] },
  { label: "escribir y corregir textos", keys: ["escribir", "corregir", "gramatica", "gramática", "redactar", "writing", "orthography"], tags: ["escritura", "corrección", "gramática"] },
  { label: "traducir", keys: ["traducir", "traduccion", "traducción", "translate", "idiomas"], tags: ["traducción", "idiomas"] },
  { label: "organizar tareas", keys: ["tareas", "organizar", "todo", "kanban", "proyectos", "project management", "productividad"], tags: ["tareas", "proyectos", "kanban", "organización"] },
  { label: "tomar notas y documentos", keys: ["notas", "documentos", "wiki", "workspace", "documentos colaborativos", "notes"], tags: ["documentos", "escritura", "workspace"] },
  { label: "hacer videollamadas", keys: ["videollamadas", "videoconferencia", "reunion", "reunión", "video calls", "llamadas"], tags: ["videollamadas", "conferencias"] },
  { label: "comunicarme en equipo", keys: ["chat", "mensajeria", "mensajería", "comunicacion", "comunicación", "canales", "teams"], tags: ["chat", "comunicación", "mensajería"] },
  { label: "escuchar música", keys: ["musica", "música", "music", "streaming de musica", "podcast", "audio"], tags: ["música", "audio", "streaming"] },
  { label: "programar y editar código", keys: ["programar", "codigo", "código", "ide", "editor de codigo", "code", "desarrollo"], tags: ["código", "editor", "ide"], categories: ["dev-tools"] },
  { label: "aplicaciones con ia", keys: ["ia", "inteligencia artificial", "ai", "chatbot", "asistente", "gpt", "machine learning"], tags: ["ia"], categories: ["ai"] },
  { label: "buscar con ia y citar fuentes", keys: ["buscar", "investigar", "fuentes", "motor de respuestas", "search"], tags: ["búsqueda", "investigación", "respuestas"] },
  { label: "jugar", keys: ["juegos", "jugar", "game", "games", "puzzle", "diversion", "diversión"], tags: ["juegos", "puzzle"], categories: ["games"] },
  { label: "proteger mi privacidad", keys: ["privacidad", "contraseñas", "seguridad", "bloquear anuncios", "vpn", "cifrado", "privacy"], tags: ["privacidad", "seguridad", "contraseñas", "bloqueador"] },
  { label: "analítica de mi web", keys: ["analitica", "analítica", "analytics", "estadisticas web", "metricas web", "métricas"], tags: ["analítica"] },
  { label: "comprimir y optimizar archivos", keys: ["comprimir", "optimizar imagenes", "optimizar imágenes", "reducir peso", "compress", "svgo"], tags: ["compresión", "optimización"] },
  { label: "trabajar sin conexión", keys: ["offline", "sin conexion", "sin conexión", "sin internet", "instalable"], tags: ["offline"], categories: ["pwas"] },
  { label: "enviar archivos entre dispositivos", keys: ["archivos", "transferir", "enviar archivos", "airdrop", "nube", "cloud"], tags: ["archivos", "transferencia", "nube"] },
  { label: "automatizar tareas repetitivas", keys: ["automatizar", "automatizacion", "automatización", "integraciones", "zapier", "workflows"], tags: ["automatización", "integraciones"] },
  { label: "hacer paginas web", keys: ["paginas web", "páginas web", "crear web", "landing", "sitio web", "website", "no-code", "sin codigo", "sin código"], tags: ["websites", "landing", "no-code"], categories: ["no-code"] },
  { label: "estudiar y aprender", keys: ["estudiar", "aprender", "educacion", "educación", "matematicas", "matemáticas", "learn"], tags: ["educación", "aprender", "matemáticas"] },
];

const ALT_RE = /(?:alternativ\w*|reemplaz\w*|sustitut\w*|similares?|reemplazo[s]?\s+de|opciones\s+a|como\s+(?:el|la|los|las)?)\s+(?:a|de|del|to|for|for\s+the)?\s*([^\?\!\.]{2,60})/i;

/** Normaliza texto: minúsculas y sin diacríticos (imágenes → imagenes). */
function normalize(s: string): string {
  return s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
}

const NEED_MAP_N = NEED_MAP.map((n) => ({ ...n, keys: n.keys.map(normalize) }));

export function parseQuery(raw: string): ParsedQuery {
  const rawTrim = (raw ?? "").trim();
  if (!rawTrim) return { raw: "", term: "", mode: "text" };

  // 1) "alternativas a X" / "reemplazo de X"
  const alt = rawTrim.match(ALT_RE);
  if (alt && alt[1]) {
    const targetName = alt[1].trim().replace(/["'¿¡]/g, "");
    if (targetName.length >= 2) {
      return { raw: rawTrim, term: targetName, mode: "alternatives", targetName };
    }
  }

  // 2) intención por necesidad (ES/EN, sin distinción de tildes)
  const lower = normalize(rawTrim);
  for (const need of NEED_MAP_N) {
    if (need.keys.some((k) => lower.includes(k))) {
      return {
        raw: rawTrim,
        term: rawTrim,
        mode: "intent",
        intentTags: need.tags,
        intentCategories: need.categories,
        label: need.label,
      };
    }
  }

  return { raw: rawTrim, term: rawTrim, mode: "text" };
}
