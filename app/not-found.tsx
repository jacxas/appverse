import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-md pt-24 text-center">
      <p className="font-mono text-sm text-violet">404</p>
      <h1 className="mt-3 font-display text-3xl font-bold">Esta órbita está vacía</h1>
      <p className="mt-3 text-sm leading-relaxed text-muted">
        La página o la aplicación que buscás no existe en APPVERSE. Puede que su envío siga en revisión o que la URL cambió.
      </p>
      <div className="mt-6 flex justify-center gap-3">
        <Link href="/" className="btn-primary px-5 py-2.5 text-sm">Ir al inicio</Link>
        <Link href="/apps" className="btn-ghost px-5 py-2.5 text-sm">Explorar catálogo</Link>
      </div>
    </div>
  );
}
