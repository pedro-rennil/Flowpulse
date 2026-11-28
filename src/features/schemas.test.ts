import { describe, expect, it } from "vitest";
import { loginSchema } from "@/features/auth/schema";
import { agendamentoSchema } from "@/features/agenda/schema";
import { clienteSchema } from "@/features/clientes/schema";
import { TIME_ERROR } from "@/lib/validation/schemas";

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

  it("aceita horários do expediente (abertura e fechamento inclusos)", () => {
    expect(agendamentoSchema.safeParse({ ...base, horario: "08:00" }).success).toBe(true);
    expect(agendamentoSchema.safeParse({ ...base, horario: "12:30" }).success).toBe(true);
    expect(agendamentoSchema.safeParse({ ...base, horario: "19:00" }).success).toBe(true);
  });

  it("rejeita horário fora do expediente, inclusive na madrugada", () => {
    for (const horario of ["03:00", "07:59", "19:01", "23:45"]) {
      expect(agendamentoSchema.safeParse({ ...base, horario }).success).toBe(false);
    }
    // Vale para qualquer status: nem para "concluído" um horário fora do expediente é válido.
    expect(
      agendamentoSchema.safeParse({ ...base, status: "concluido", horario: "03:00" }).success,
    ).toBe(false);
  });

  it("mantém a mensagem de formato quando o horário é malformado", () => {
    const parsed = agendamentoSchema.safeParse({ ...base, horario: "9:00" });
    expect(parsed.success).toBe(false);
    // O refine do expediente não pode mascarar o erro de formato do timeSchema.
    if (!parsed.success) expect(parsed.error.issues[0]?.message).toBe(TIME_ERROR);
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
