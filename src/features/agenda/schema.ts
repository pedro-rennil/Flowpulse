import { z } from "zod";
import {
  EXPEDIENTE,
  SERVICO_IDS,
  STATUS_AGENDAMENTO,
  isDentroDoExpediente,
} from "@/types/domain";
import { HORARIO_PATTERN, dateKeySchema, timeSchema } from "@/lib/validation/schemas";

/** Schema do formulário de agendamento (cliente + servidor). */
export const agendamentoSchema = z.object({
  id: z.string().trim().max(64).optional(),
  clienteId: z.string().trim().min(1, "Selecione um cliente."),
  servico: z.enum(SERVICO_IDS, { message: "Selecione um serviço." }),
  data: dateKeySchema,
  // Formato inválido é reportado pelo próprio timeSchema; aqui só a janela.
  horario: timeSchema.refine(
    (value) => !HORARIO_PATTERN.test(value) || isDentroDoExpediente(value),
    { message: `Fora do horário de funcionamento (${EXPEDIENTE.inicio}–${EXPEDIENTE.fim}).` },
  ),
  status: z.enum(STATUS_AGENDAMENTO, { message: "Selecione um status." }),
  observacao: z
    .string()
    .trim()
    .max(300, "Use no máximo 300 caracteres.")
    .optional()
    .or(z.literal("")),
});

export type AgendamentoFormInput = z.infer<typeof agendamentoSchema>;
