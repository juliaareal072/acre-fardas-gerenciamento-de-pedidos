"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { usePathname } from "next/navigation";
import { usePerfil } from "@/components/permission-provider";
import { podeAcessarRota, rotaDeNavegacao } from "@/lib/permissoes";

const telasDeSetor = [
  { href: "/corte", label: "Corte" },
  { href: "/sublimacao", label: "Sublimação" },
  { href: "/confeccao", label: "Confecção" },
];

export function Nav({ href, active, children }: { href: string; active: boolean; children: ReactNode }) {
  const pathname = usePathname();
  const perfil = usePerfil();
  if (!podeAcessarRota(perfil, href)) return null;

  const telasPermitidas = href === "#quadro"
    ? telasDeSetor.filter((tela) => podeAcessarRota(perfil, tela.href))
    : [];
  const mostraPedidos = href === "#quadro" && podeAcessarRota(perfil, "/atendimento/pedidos");

  return (
    <>
      <Link className={`nav-link ${active ? "active" : ""}`} href={rotaDeNavegacao(href)}>
        <span>{children}</span>
      </Link>
      {mostraPedidos && (
        <Link className={`nav-link ${pathname.startsWith("/atendimento/pedidos") ? "active" : ""}`} href="/atendimento/pedidos">
          <span>Pedidos / OS</span>
        </Link>
      )}
      {telasPermitidas.map((tela) => (
        <Link className={`nav-link ${pathname === tela.href ? "active" : ""}`} href={tela.href} key={tela.href}>
          <span>{tela.label}</span>
        </Link>
      ))}
    </>
  );
}
