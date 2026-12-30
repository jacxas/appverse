import type { Metadata } from "next";
import { SubmitForm } from "@/components/submit-form";
import { SectionHeader } from "@/components/section";

export const metadata: Metadata = {
  title: "Publicar aplicación",
  description: "Envía tu web app, PWA, herramienta de IA o SaaS al catálogo global de APPVERSE.",
};

export default function SubmitPage() {
  return (
    <div className="pt-10">
      <SectionHeader
        title="Publicar una aplicación"
        subtitle="El envío entra en revisión con verificación técnica. Sin datos inflados: lo que no esté verificable se mostrará como pendiente."
      />
      <div className="grid gap-8 lg:grid-cols-[1fr_300px]">
        <SubmitForm />
        <aside className="flex h-fit flex-col gap-4">
          <div className="glass rounded-2xl p-5">
            <h3 className="text-sm font-semibold">Qué revisamos</h3>
            <ul className="mt-3 space-y-2 text-sm leading-relaxed text-muted">
              <li>· Que la app funcione realmente en la URL indicada.</li>
              <li>· Descripción honesta y en español.</li>
              <li>· Procedencia: sitio oficial, repositorio si es open source.</li>
              <li>· Manifest y service worker si se declara PWA.</li>
              <li>· Sin spam, malvertising o prácticas engañosas.</li>
            </ul>
          </div>
          <div className="glass rounded-2xl p-5">
            <h3 className="text-sm font-semibold">Tiempos</h3>
            <p className="mt-2 text-sm leading-relaxed text-muted">
              Revisión estándar en la cola pública. Las suscripciones de desarrollador incluyen revisión acelerada
              (módulo de monetización, fase 7 del plan).
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}
