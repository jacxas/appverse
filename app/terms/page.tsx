import type { Metadata } from "next";
import Link from "next/link";
import { Badge } from "@/components/badge";

export const metadata: Metadata = {
  title: "Términos de uso",
  description:
    "Condiciones de uso de APPVERSE: naturaleza del directorio, política de envíos, propiedad intelectual, límites de responsabilidad y retirada de contenido.",
};

const SECTIONS = [
  {
    title: "1. Naturaleza del servicio",
    body: [
      "APPVERSE es un directorio y motor de descubrimiento de aplicaciones web de acceso gratuito. La inclusión de una aplicación en el catálogo no implica recomendación, alianza comercial ni afiliación con sus creadores.",
      "La información técnica se ofrece tal como fue verificada en la fecha indicada en cada ficha. Los sitios web cambian: una app puede modificar su comportamiento después de una auditoría, y APPVERSE no puede garantizar el estado actual entre ciclos de re-verificación.",
    ],
  },
  {
    title: "2. Marcas y propiedad intelectual",
    body: [
      "Los nombres, logotipos y marcas de las aplicaciones listadas pertenecen a sus respectivos propietarios. Su uso en APPVERSE es descriptivo e identificativo, con fines de catálogo, y no implica patrocinio ni aprobación.",
      "El código, los textos editoriales, la metodología de verificación y la estructura de datos de APPVERSE son propiedad de sus autores. Se permite la cita con enlace a la ficha original; no está permitida la reutilización masiva del catálogo sin autorización (la API pública define los límites de uso razonable).",
    ],
  },
  {
    title: "3. Envíos de aplicaciones",
    body: [
      "Al enviar una aplicación declaras que eres su propietario o tienes autorización para promoverla, y que los datos aportados son ciertos. Los envíos pasan por revisión editorial y verificación técnica antes de publicarse; pueden rechazarse por motivos de calidad, seguridad, contenido ilegal o catalogación incorrecta.",
      "Un envío rechazado puede corregirse y reenviarse. No se aceptan pagos por publicación: la monetización existe por separado (patrocinios identificados como tales) y nunca altera la verificación técnica ni el orden editorial del catálogo.",
    ],
  },
  {
    title: "4. Contenido de la comunidad",
    body: [
      "Las reseñas son opiniones de sus autores. APPVERSE no endosa opiniones individuales y puede retirar contenido que contenga spam, difamación, datos personales de terceros o incumplimientos legales.",
      "No está permitido manipular métricas (vistas, clics, reseñas) por medios automatizados. La manipulación detectada provoca la retirada de la ficha afectada.",
    ],
  },
  {
    title: "5. Límites de responsabilidad",
    body: [
      "APPVERSE se ofrece &laquo;tal cual&raquo;, sin garantías de disponibilidad continua o ausencia de errores. No respondemos por daños derivados del uso de aplicaciones externas enlazadas desde el catálogo: cada app es un producto independiente con sus propios términos.",
      "Los datos técnicos (rendimiento, auditorías, métricas de repositorio) son mediciones en un momento dado y se publican con su fecha y evidencia; no constituyen una garantía de calidad futura.",
    ],
  },
  {
    title: "6. Retirada y contacto",
    body: [
      "Si eres propietario de una aplicación y deseas modificar o retirar tu ficha, o si consideras que un contenido infringe tus derechos, escríbenos a contact@appverse.app con la evidencia correspondiente. Atendemos las solicitudes válidas con prioridad.",
      "Estos términos pueden actualizarse; los cambios sustanciales se anunciarán en el sitio. El uso continuado del servicio tras una actualización implica su aceptación.",
    ],
  },
];

export default function TermsPage() {
  return (
    <div className="pt-10">
      <div className="max-w-3xl">
        <Badge tone="cyan">Legal</Badge>
        <h1 className="mt-4 font-display text-2xl font-bold tracking-tight sm:text-3xl">Términos de uso</h1>
        <p className="mt-4 leading-relaxed text-muted">
          Condiciones que rigen el uso del directorio APPVERSE, tanto para visitantes como para desarrolladores que
          publican sus aplicaciones o participan en la comunidad.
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
        <p className="text-sm text-faint">Última actualización: diciembre de 2025.</p>
        <div className="flex flex-wrap gap-3">
          <Link href="/privacy" className="btn-ghost px-5 py-2.5 text-sm">Política de privacidad</Link>
          <Link href="/about" className="btn-ghost px-5 py-2.5 text-sm">Acerca de APPVERSE</Link>
        </div>
      </div>
    </div>
  );
}
