import { z } from "zod";

/** Schema do login — usado no cliente (UX) e no servidor (autoritativo). */
export const loginSchema = z.object({
  email: z
    .string()
    .trim()
    .max(160, "E-mail muito longo.")
    .refine((value) => z.email().safeParse(value).success, "Informe um e-mail válido."),
  password: z
    .string()
    .min(8, "A senha tem ao menos 8 caracteres.")
    .max(128, "A senha tem no máximo 128 caracteres."),
  next: z.string().max(256).optional(),
});

export type LoginInput = z.infer<typeof loginSchema>;
