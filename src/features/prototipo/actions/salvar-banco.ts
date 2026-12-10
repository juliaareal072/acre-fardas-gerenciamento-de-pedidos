import { salvarBancoLocal } from "../queries/local-storage";
import type { Database } from "../types";

export function persistirBanco(database: Database) {
  salvarBancoLocal(database);
}
