import type { Metadata, Viewport } from "next";
import { Sora, Inter } from "next/font/google";
import "./globals.css";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";

const sora = Sora({ subsets: ["latin"], variable: "--font-sora", display: "swap" });
const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });

export const metadata: Metadata = {
  title: {
    default: "APPVERSE — The Universe of Web Apps",
    template: "%s · APPVERSE",
  },
  description:
    "Descubre, compara, verifica e instala web apps, PWAs, herramientas de IA y software open source. El directorio global de nueva generación con datos técnicos verificados.",
  keywords: ["web apps", "PWA", "progressive web apps", "directorio", "herramientas web", "open source", "IA"],
  applicationName: "APPVERSE",
  alternates: {
    types: { "application/rss+xml": "/feed.xml" },
  },
  openGraph: {
    title: "APPVERSE — The Universe of Web Apps",
    description: "El directorio global de nueva generación: descubrimiento inteligente, verificación técnica y Creator Studio.",
    type: "website",
    locale: "es",
  },
};

export const viewport: Viewport = {
  themeColor: "#06060c",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es" className={`${sora.variable} ${inter.variable}`}>
      <body className="min-h-screen antialiased">
        <Header />
        <main className="mx-auto w-full max-w-6xl px-4 pb-20 sm:px-6">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
