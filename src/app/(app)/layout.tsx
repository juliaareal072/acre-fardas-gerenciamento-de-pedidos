"use client";

import { useEffect, useState, type ReactNode } from "react";
import { PerfilProvider } from "@/components/permission-provider";
import { carregarPerfilLocal } from "@/features/prototipo/queries/local-storage";

export default function LayoutAplicacao({ children }: { children: ReactNode }) {
  const [perfil, setPerfil] = useState("Administrador");

  useEffect(() => {
    try {
      setPerfil(carregarPerfilLocal());
    } catch (error) {
      console.error("Não foi possível carregar o perfil local.", error);
    }
  }, []);

  return <PerfilProvider perfil={perfil}>{children}</PerfilProvider>;
}
