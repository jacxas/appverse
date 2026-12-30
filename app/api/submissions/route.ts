import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getDeveloperSession } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      name?: string; url?: string; tagline?: string; description?: string;
      categorySlug?: string; tags?: string; pricing?: string;
      openSource?: boolean; repoUrl?: string;
      developerName?: string; developerEmail?: string;
    };

    const name = body.name?.trim() ?? "";
    const url = body.url?.trim() ?? "";
    if (name.length < 2) return NextResponse.json({ error: "El nombre debe tener al menos 2 caracteres." }, { status: 400 });

    let parsedUrl: URL;
    try {
      parsedUrl = new URL(url.startsWith("http") ? url : `https://${url}`);
    } catch {
      return NextResponse.json({ error: "URL inválida." }, { status: 400 });
    }
    if (!/^https?:$/.test(parsedUrl.protocol)) return NextResponse.json({ error: "Solo se admiten URLs http(s)." }, { status: 400 });
    if ((body.tagline?.trim() ?? "").length < 10) return NextResponse.json({ error: "La frase descriptiva debe tener al menos 10 caracteres." }, { status: 400 });
    if ((body.description?.trim() ?? "").length < 60) return NextResponse.json({ error: "La descripción debe tener al menos 60 caracteres." }, { status: 400 });

    const canonical = `${parsedUrl.protocol}//${parsedUrl.host}${parsedUrl.pathname.replace(/\/$/, "")}`;

    const dupApp = await db.app.findFirst({ where: { url: canonical } });
    if (dupApp) return NextResponse.json({ error: `Esa URL ya está en el catálogo: ${dupApp.name}. Reclamá la ficha desde el Creator Studio.` }, { status: 409 });

    const dupPending = await db.submission.findFirst({ where: { url: canonical, status: "pending" } });
    if (dupPending) return NextResponse.json({ error: "Ya existe un envío pendiente para esa URL. La revisión está en curso." }, { status: 409 });

    const session = await getDeveloperSession();
    if (!session && (!body.developerName?.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(body.developerEmail ?? ""))) {
      return NextResponse.json({ error: "Necesitás una sesión de desarrollador o indicar nombre y email de contacto." }, { status: 400 });
    }

    // tags: aceptar string "a, b" o array ["a","b"]
    const tagsRaw = Array.isArray(body.tags) ? body.tags.join(",") : (body.tags ?? "");
    const tagsList = tagsRaw.split(",").map((t) => t.trim().toLowerCase()).filter(Boolean);

    const submission = await db.submission.create({
      data: {
        name,
        url: canonical,
        tagline: body.tagline!.trim(),
        description: body.description!.trim(),
        categorySlug: body.categorySlug || null,
        tags: JSON.stringify(tagsList),
        pricing: body.pricing || "free",
        openSource: !!body.openSource,
        repoUrl: body.repoUrl?.trim() || null,
        developerId: session?.id ?? null,
        developerName: session ? null : body.developerName!.trim(),
        developerEmail: session ? null : body.developerEmail!.trim().toLowerCase(),
      },
    });

    return NextResponse.json({ ok: true, id: submission.id, message: "Envío recibido. Entrará en la cola de revisión con verificación técnica." });
  } catch {
    return NextResponse.json({ error: "Error al procesar el envío." }, { status: 500 });
  }
}
