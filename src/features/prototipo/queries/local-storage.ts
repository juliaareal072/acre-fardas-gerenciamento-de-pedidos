import type { Database } from "../types";

const STORAGE_KEY = "acre-fardas-local-v1";

export function carregarPerfilLocal() {
  const stored = localStorage.getItem(STORAGE_KEY);
  if (!stored) return "Administrador";
  const parsed = JSON.parse(stored) as Partial<Database>;
  return parsed.session?.role ?? "Administrador";
}

export function carregarBancoLocal(fallback: Database): Database {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (!stored) return fallback;
    const parsed = JSON.parse(stored) as Partial<Database>;
    return Array.isArray(parsed.users) ? { ...fallback, ...parsed } : fallback;
  } catch {
    return fallback;
  }
}

export function salvarBancoLocal(database: Database) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(database));
}
