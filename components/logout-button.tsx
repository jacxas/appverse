"use client";

import { useRouter } from "next/navigation";

export function LogoutButton() {
  const router = useRouter();
  return (
    <button
      onClick={async () => {
        await fetch("/api/auth/logout", { method: "POST" });
        router.refresh();
      }}
      className="btn-ghost px-4 py-2.5 text-sm"
    >
      Cerrar sesión
    </button>
  );
}
