import type { ReactNode } from "react";

export function Badge({ children, tone = "default" }: { children: ReactNode; tone?: "default" | "violet" | "cyan" | "success" | "warn" | "danger" }) {
  const tones: Record<string, string> = {
    default: "border-line bg-panel-2 text-muted",
    violet: "border-violet/40 bg-violet/10 text-violet",
    cyan: "border-cyan/40 bg-cyan/10 text-cyan",
    success: "border-success/40 bg-success/10 text-success",
    warn: "border-warn/40 bg-warn/10 text-warn",
    danger: "border-danger/40 bg-danger/10 text-danger",
  };
  return (
    <span className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-medium leading-5 ${tones[tone]}`}>
      {children}
    </span>
  );
}

export const PRICING_LABELS: Record<string, string> = {
  free: "Gratis",
  freemium: "Freemium",
  paid: "De pago",
  subscription: "Suscripción",
};
