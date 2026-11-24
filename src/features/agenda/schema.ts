import { z } from "zod";
import { STATUS_AGENDAMENTO, SERVICO_IDS } from "@/types/domain";
import { dateKeySchema, timeSchema } from "@/lib/validation/schemas";

/** Schema do formulário de agendamento (cliente + servidor). */
export const agendamentoSchema = z.object({
  id: z.string().trim().max(64).optional(),
  clienteId: z.string().trim().min(1, "Selecione um cliente."),
  servico: z.enum(SERVICO_IDS, { message: "Selecione um serviço." }),
  data: dateKeySchema,
  horario: timeSchema,
  status: z.enum(STATUS_AGENDAMENTO, { message: "Selecione um status." }),
  observacao: z
    .string()
    .trim()
    .max(300, "Use no máximo 300 caracteres.")
    .optional()
    .or(z.literal("")),
});

export type AgendamentoFormInput = z.infer<typeof agendamentoSchema>;
