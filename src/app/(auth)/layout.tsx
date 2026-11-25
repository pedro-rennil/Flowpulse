import Link from "next/link";
import type { ReactNode } from "react";
import { PulseMark } from "@/components/brand/pulse-mark";
import { siteConfig } from "@/config/site";

export default function AuthLayout({ children }: { children: ReactNode }): React.ReactElement {
  return (
    <div className="flex min-h-screen flex-col bg-sunken">
      <header className="flex h-16 items-center px-6">
        <Link href="/" className="flex items-center gap-2.5 rounded-md p-1">
          <PulseMark />
          <span className="text-sm font-semibold tracking-tight text-fg">{siteConfig.name}</span>
        </Link>
      </header>

      <main className="flex flex-1 items-center justify-center px-4 py-6">
        <div className="w-full max-w-md">
          <div className="rounded-card border border-border bg-raised p-6 shadow-card sm:p-8">
            {children}
          </div>
          <p className="mt-4 text-center text-xs text-fg-subtle">
            Demo de portfólio — dados simulados, nenhuma informação real é armazenada.
          </p>
        </div>
      </main>
    </div>
  );
}
