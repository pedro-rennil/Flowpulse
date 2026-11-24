"use client";

import { Toaster } from "sonner";
import { ThemeProvider, useTheme } from "@/components/theme/theme-provider";

function AppToaster(): React.ReactElement {
  const { theme } = useTheme();
  return (
    <Toaster
      theme={theme}
      position="top-right"
      closeButton
      toastOptions={{
        classNames: {
          toast: "rounded-card border border-border bg-raised text-fg shadow-popover",
        },
      }}
    />
  );
}

/** Providers globais de client: tema + notificações (toasts). */
export function Providers({ children }: { children: React.ReactNode }): React.ReactElement {
  return (
    <ThemeProvider>
      {children}
      <AppToaster />
    </ThemeProvider>
  );
}
