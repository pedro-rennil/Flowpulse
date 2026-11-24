/** Identidade do produto — usada em metadata, landing e e-mails. */
export const siteConfig = {
  name: "FlowPulse",
  tagline: "Painel operacional e de agendamento para pequenos negócios",
  description:
    "FlowPulse centraliza agenda, clientes e pendências de barbearias, salões e clínicas pequenas em um painel rápido, seguro e fácil de operar no dia a dia.",
  url: process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000",
} as const;
