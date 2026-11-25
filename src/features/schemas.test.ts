import { describe, expect, it } from "vitest";
import { loginSchema } from "@/features/auth/schema";
import { agendamentoSchema } from "@/features/agenda/schema";
import { clienteSchema } from "@/features/clientes/schema";

describe("loginSchema", () => {
  it("aceita credenciais válidas", () => {
    const parsed = loginSchema.safeParse({
      email: "admin@flowpulse.dev",
      password: "admin12345",
    });
    expect(parsed.success).toBe(true);
  });

  it("rejeita e-mail inválido", () => {
    expect(loginSchema.safeParse({ email: "nao-e-email", password: "admin12345" }).success).toBe(
      false,
    );
  });

  it("rejeita senha curta", () => {
    expect(loginSchema.safeParse({ email: "admin@flowpulse.dev", password: "123" }).success).toBe(
      false,
    );
  });
});

describe("agendamentoSchema", () => {
  const base = {
    clienteId: "cli-01",
    servico: "corte",
    data: "2026-11-24",
    horario: "09:00",
    status: "confirmado",
  };

  it("aceita um agendamento válido", () => {
    expect(agendamentoSchema.safeParse(base).success).toBe(true);
  });

  it("rejeita serviço fora do catálogo", () => {
    expect(agendamentoSchema.safeParse({ ...base, servico: "massagem" }).success).toBe(false);
  });

  it("rejeita data inexistente no calendário", () => {
    expect(agendamentoSchema.safeParse({ ...base, data: "2026-02-30" }).success).toBe(false);
  });

  it("rejeita horário inválido", () => {
    expect(agendamentoSchema.safeParse({ ...base, horario: "25:00" }).success).toBe(false);
  });

  it("exige cliente", () => {
    expect(agendamentoSchema.safeParse({ ...base, clienteId: "" }).success).toBe(false);
  });
});

describe("clienteSchema", () => {
  it("aceita cliente válido e normaliza o telefone", () => {
    const parsed = clienteSchema.safeParse({
      nome: "Camila Souza",
      telefone: "(11) 98765-4321",
      email: "camila@exemplo.com",
      observacao: "",
    });
    expect(parsed.success).toBe(true);
    if (parsed.success) expect(parsed.data.telefone).toBe("11987654321");
  });

  it("rejeita nome curto demais", () => {
    expect(
      clienteSchema.safeParse({ nome: "Ab", telefone: "11987654321", email: "" }).success,
    ).toBe(false);
  });

  it("rejeita telefone inválido", () => {
    expect(
      clienteSchema.safeParse({ nome: "Camila Souza", telefone: "123", email: "" }).success,
    ).toBe(false);
  });

  it("aceita e-mail vazio (campo opcional)", () => {
    expect(
      clienteSchema.safeParse({ nome: "Camila Souza", telefone: "11987654321", email: "" }).success,
    ).toBe(true);
  });
});
