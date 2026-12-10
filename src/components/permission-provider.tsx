"use client";

import { createContext, useContext, type ReactNode } from "react";

const PerfilContext = createContext("Administrador");

export function PerfilProvider({ perfil, children }: { perfil: string; children: ReactNode }) {
  return <PerfilContext.Provider value={perfil}>{children}</PerfilContext.Provider>;
}

export function usePerfil() {
  return useContext(PerfilContext);
}
