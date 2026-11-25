import { cn } from "@/lib/core/cn";

export interface PulseMarkProps {
  readonly className?: string;
}

/**
 * Marca do FlowPulse: a batida (pulse) do dia desenhada à mão.
 * Grafismo em traço — sem caixa de ícone — para funcionar como logo,
 * não como chrome de interface.
 */
export function PulseMark({ className }: PulseMarkProps): React.ReactElement {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2.4}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={cn("size-6 text-brand-600 dark:text-brand-400", className)}
    >
      <path d="M2 12h4l2-6.5 3.5 13 2.5-6.5h8" />
    </svg>
  );
}
