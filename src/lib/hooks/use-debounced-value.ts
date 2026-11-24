"use client";

import { useEffect, useState } from "react";

/**
 * Valor com debounce — usado para busca sincronizada na URL.
 * Evita disparar uma navegação por tecla digitada.
 */
export function useDebouncedValue<T>(value: T, delayMs: number): T {
  const [debounced, setDebounced] = useState(value);

  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delayMs);
    return () => clearTimeout(timer);
  }, [value, delayMs]);

  return debounced;
}
