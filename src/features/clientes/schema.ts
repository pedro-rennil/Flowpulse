import { z } from "zod";
import { emailSchema, telefoneSchema, texto } from "@/lib/validation/schemas";

/** Schema de cliente — compartilhado entre formulário e Server Action. */
export const clienteSchema = z.object({
  id: z.string().trim().max(64).optional(),
  nome: texto(3, 80),
  telefone: telefoneSchema,
  email: emailSchema,
  observacao: z
    .string()
    .trim()
    .max(300, "Use no máximo 300 caracteres.")
    .optional()
    .or(z.literal("")),
});

export type ClienteFormInput = z.infer<typeof clienteSchema>;
