import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "APPVERSE — The Universe of Web Apps",
    short_name: "APPVERSE",
    description: "Descubre, compara y publica web apps, PWAs, herramientas de IA y open source.",
    start_url: "/",
    display: "standalone",
    background_color: "#06060c",
    theme_color: "#06060c",
    lang: "es",
    icons: [{ src: "/icon.svg", sizes: "any", type: "image/svg+xml", purpose: "any" }],
  };
}
