"use server";

import { redirect } from "next/navigation";
import { destroySession } from "@/auth/session";
import { logger } from "@/lib/core/logger";

/** Logout: remove o cookie de sessão e retorna ao login. */
export async function logoutAction(): Promise<void> {
  await destroySession();
  logger.info("logout");
  redirect("/login");
}
