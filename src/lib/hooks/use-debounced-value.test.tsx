import { act, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { useDebouncedValue } from "@/lib/hooks/use-debounced-value";

describe("useDebouncedValue", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("mantém o valor anterior enquanto o intervalo não passa", () => {
    const { result, rerender } = renderHook(
      ({ value }) => useDebouncedValue(value, 300),
      { initialProps: { value: "ca" } },
    );

    expect(result.current).toBe("ca");

    rerender({ value: "camila" });
    expect(result.current).toBe("ca");

    act(() => {
      vi.advanceTimersByTime(299);
    });
    expect(result.current).toBe("ca");
  });

  it("propaga o valor final após o intervalo", () => {
    const { result, rerender } = renderHook(
      ({ value }) => useDebouncedValue(value, 300),
      { initialProps: { value: "ca" } },
    );

    rerender({ value: "camila" });

    act(() => {
      vi.advanceTimersByTime(300);
    });
    expect(result.current).toBe("camila");
  });

  it("reinicia o relógio a cada tecla (não dispara no meio da digitação)", () => {
    const { result, rerender } = renderHook(
      ({ value }) => useDebouncedValue(value, 300),
      { initialProps: { value: "c" } },
    );

    rerender({ value: "ca" });
    act(() => {
      vi.advanceTimersByTime(200);
    });

    rerender({ value: "cam" });
    act(() => {
      vi.advanceTimersByTime(200);
    });
    expect(result.current).toBe("c");

    act(() => {
      vi.advanceTimersByTime(100);
    });
    expect(result.current).toBe("cam");
  });
});
