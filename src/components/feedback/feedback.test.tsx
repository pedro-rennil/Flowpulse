import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { EmptyState } from "@/components/feedback/empty-state";
import { StatusBadge } from "@/features/agenda/status-badge";

describe("EmptyState", () => {
  it("mostra título, descrição e ação", async () => {
    const onClick = vi.fn();
    const user = userEvent.setup();

    render(
      <EmptyState
        title="Nenhum cliente encontrado"
        description="Tente outro termo de busca."
        action={{ label: "Novo cliente", onClick }}
      />,
    );

    expect(screen.getByText("Nenhum cliente encontrado")).toBeInTheDocument();
    expect(screen.getByText("Tente outro termo de busca.")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Novo cliente" }));
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it("omite a ação quando não há callback", () => {
    render(<EmptyState title="Vazio" description="Nada por aqui" />);
    expect(screen.queryByRole("button")).toBeNull();
  });
});

describe("StatusBadge", () => {
  it("traduz cada status para o rótulo exibido", () => {
    const casos = [
      ["pendente", "Pendente"],
      ["confirmado", "Confirmado"],
      ["concluido", "Concluído"],
      ["cancelado", "Cancelado"],
    ] as const;

    for (const [status, rotulo] of casos) {
      const { unmount } = render(<StatusBadge status={status} />);
      expect(screen.getByText(rotulo)).toBeInTheDocument();
      unmount();
    }
  });
});
