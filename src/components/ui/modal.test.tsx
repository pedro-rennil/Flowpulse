import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { Modal } from "@/components/ui/modal";

describe("Modal", () => {
  it("não renderiza quando está fechado", () => {
    render(
      <Modal open={false} onClose={() => undefined} title="Editar cliente">
        <p>Conteúdo</p>
      </Modal>,
    );

    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("expõe diálogo acessível com título e descrição", () => {
    render(
      <Modal
        open
        onClose={() => undefined}
        title="Editar cliente"
        description="Atualize os dados cadastrais."
      >
        <p>Conteúdo</p>
      </Modal>,
    );

    const dialog = screen.getByRole("dialog");
    expect(dialog).toHaveAttribute("aria-modal", "true");
    expect(screen.getByText("Editar cliente")).toBeInTheDocument();
    expect(screen.getByText("Atualize os dados cadastrais.")).toBeInTheDocument();
  });

  it("fecha com a tecla Escape", async () => {
    const onClose = vi.fn();
    const user = userEvent.setup();

    render(
      <Modal open onClose={onClose} title="Editar cliente">
        <p>Conteúdo</p>
      </Modal>,
    );

    await user.keyboard("{Escape}");
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("fecha pelo botão de fechar", async () => {
    const onClose = vi.fn();
    const user = userEvent.setup();

    render(
      <Modal open onClose={onClose} title="Editar cliente">
        <p>Conteúdo</p>
      </Modal>,
    );

    await user.click(screen.getByRole("button", { name: "Fechar" }));
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("move o foco para dentro do diálogo", async () => {
    render(
      <Modal open onClose={() => undefined} title="Editar cliente">
        <button type="button">Foco interno</button>
      </Modal>,
    );

    const dialog = screen.getByRole("dialog");
    await waitFor(() => {
      expect(dialog.contains(document.activeElement)).toBe(true);
    });
  });
});
