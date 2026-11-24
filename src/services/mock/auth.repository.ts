import "server-only";
import { normalizeSearch } from "@/lib/format/search";
import type { AuthRepository, AuthUser } from "@/services/ports/auth.repository";
import { getMockDb, simulateLatency } from "@/services/mock/db";

/** Adapter mock de credenciais — consulta por e-mail normalizado. */
export const authRepository: AuthRepository = {
  async findByEmail(email: string): Promise<AuthUser | null> {
    await simulateLatency();
    const target = normalizeSearch(email);
    return (
      getMockDb().usuarios.find((user) => normalizeSearch(user.email) === target) ?? null
    );
  },

  async findById(id: string): Promise<AuthUser | null> {
    await simulateLatency();
    return getMockDb().usuarios.find((user) => user.id === id) ?? null;
  },
};
