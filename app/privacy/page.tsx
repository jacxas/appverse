import type { Metadata } from "next";
import Link from "next/link";
import { Badge } from "@/components/badge";

export const metadata: Metadata = {
  title: "Política de privacidad",
  description:
    "Qué datos trata APPVERSE, con qué base legal, cuánto tiempo los conserva y qué derechos tienes. Datos mínimos, sin rastreo publicitario.",
};

const SECTIONS = [
  {
    title: "1. Responsable del tratamiento",
    body: [
      "APPVERSE es un directorio independiente de aplicaciones web. Para cualquier consulta sobre privacidad puedes escribir a contact@appverse.app.",
      "Este sitio no vende datos personales, no los alquila y no los comparte con terceros con fines publicitarios.",
    ],
  },
  {
    title: "2. Qué datos tratamos",
    body: [
      "Visitante anónimo: asignamos una cookie técnica (appverse_visitor) con un identificador aleatorio generado en tu navegador. No contiene datos personales ni permite identificarte; se usa exclusivamente para guardar tu lista de favoritos sin que necesites crear una cuenta. Caduca al año y puedes eliminarla borrando las cookies del sitio.",
      "Cuentas de desarrollador: si te registras en el Creator Studio tratamos el nombre, el correo electrónico y una firma verificadora de tu contraseña (hash scrypt con sal aleatoria). Nunca almacenamos la contraseña en texto plano. El correo se usa para la sesión y para comunicaciones operativas sobre tus fichas y envíos.",
      "Reseñas: el nombre de autor que elijas y el contenido que publiques. Son seudónimos: elige el nombre que quieras mostrar.",
      "Métricas agregadas: vistas y clics de salida por ficha, contados de forma anónima y almacenados como totales, sin perfiles individuales de navegación.",
    ],
  },
  {
    title: "3. Cookies",
    body: [
      "Usamos el mínimo necesario: appverse_visitor (favoritos anónimos), appverse_session (sesión de desarrollador, httpOnly) y appverse_admin (sesión de administración, httpOnly). Las cookies de sesión se firman con HMAC-SHA256 y son httpOnly: no son legibles por JavaScript.",
      "No hay cookies de publicidad, ni de redes sociales, ni de terceros de análisis.",
    ],
  },
  {
    title: "4. Datos de terceros en las fichas",
    body: [
      "Las fichas muestran metadatos públicos obtenidos por API oficiales (por ejemplo, estrellas y licencia de un repositorio vía GitHub API) siempre con procedencia y fecha citadas. APPVERSE no tratega datos personales de terceros: trata información pública de los proyectos.",
      "Al hacer clic en una ficha sales al sitio de la aplicación, que tendrá su propia política de privacidad: esta solo cubre appverse.",
    ],
  },
  {
    title: "5. Conservación y seguridad",
    body: [
      "Los datos se conservan mientras la cuenta esté activa o la ficha publicada. Puedes solicitar la eliminación de tu cuenta y de tus fichas en cualquier momento.",
      "Medidas técnicas: contraseñas con scrypt y sal aleatoria, sesiones firmadas y httpOnly, identificador de visitante sin datos personales, y principio de minimización: no pedimos lo que no necesitamos.",
    ],
  },
  {
    title: "6. Tus derechos",
    body: [
      "Puedes solicitar acceso, rectificación, eliminación y portabilidad de los datos asociados a tu cuenta escribiendo a contact@appverse.app. Respondemos en un plazo razonable y verificamos la identidad de la solicitud cuando corresponde.",
      "Si consideras que algún contenido te afecta (por ejemplo, una reseña o una ficha), escríbenos e investigaremos la solicitud.",
    ],
  },
];

export default function PrivacyPage() {
  return (
    <div className="pt-10">
      <div className="max-w-3xl">
        <Badge tone="cyan">Legal</Badge>
        <h1 className="mt-4 font-display text-2xl font-bold tracking-tight sm:text-3xl">Política de privacidad</h1>
        <p className="mt-4 leading-relaxed text-muted">
          APPVERSE aplica un principio de minimización: tratamos la menor cantidad de datos posible para que el
          directorio funcione. Esta política explica, en lenguaje directo, qué se guarda, por qué y durante cuánto
          tiempo.
        </p>
      </div>

      <div className="mt-10 max-w-3xl space-y-8">
        {SECTIONS.map((s) => (
          <section key={s.title}>
            <h2 className="font-display text-lg font-semibold">{s.title}</h2>
            <div className="mt-3 space-y-3 leading-relaxed text-muted">
              {s.body.map((p, i) => (
                <p key={i}>{p}</p>
              ))}
            </div>
          </section>
        ))}
        <p className="text-sm text-faint">Última actualización de esta política: diciembre de 2025.</p>
        <div className="flex flex-wrap gap-3">
          <Link href="/terms" className="btn-ghost px-5 py-2.5 text-sm">Términos de uso</Link>
          <Link href="/about" className="btn-ghost px-5 py-2.5 text-sm">Acerca de APPVERSE</Link>
        </div>
      </div>
    </div>
  );
}
