"use client";

import { useEffect, useMemo, useState, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import { Brand } from "@/components/ui";
import { Nav, rotaAtiva } from "@/components/ui/nav";
import { sair } from "@/app/(app)/actions/auth";

const nomesDasTelas = [
  { href: "/painel", label: "Painel gerencial", icon: "▦" },
  { href: "/acompanhamento", label: "Quadro de pedidos", imagem: "/icons/quadro-de-pedidos.png" },
  { href: "/atendimento/pedidos", label: "Atendimento", icon: "▤" },
  { href: "/corte", label: "Corte", icon: "✂" },
  { href: "/sublimacao", label: "Sublimação", icon: "▧" },
  { href: "/confeccao", label: "Confecção", icon: "▥" },
  { href: "/atendimento/clientes", label: "Clientes", icon: "♧" },
  { href: "/acompanhamento/apontamentos", label: "Apontamentos", icon: "◷" },
];

function iniciais(nome: string) {
  return nome.trim().split(/\s+/).slice(0, 2).map((parte) => parte[0]?.toUpperCase() ?? "").join("") || "AF";
}

function telaAtual(pathname: string) {
  const tela = nomesDasTelas.find(({ href }) => rotaAtiva(pathname, href));
  if (tela) return tela.label;
  if (pathname.startsWith("/acompanhamento")) return "Acompanhamento";
  if (pathname.startsWith("/administracao")) return "Administração";
  return "Painel gerencial";
}

export function AppShell({ children, nome, papel }: { children: ReactNode; nome: string; papel: string }) {
  const pathname = usePathname();
  const [mobileMenu, setMobileMenu] = useState(false);
  const dataAtual = useMemo(() => new Intl.DateTimeFormat("pt-BR", { dateStyle: "full" }).format(new Date()), []);

  useEffect(() => setMobileMenu(false), [pathname]);

  return (
    <>
      <header className="topbar">
        <button className="mobile-menu" onClick={() => setMobileMenu((aberto) => !aberto)} aria-label="Abrir menu" aria-expanded={mobileMenu}>☰</button>
        <Brand />
        <div className="crumb"><span>Área de trabalho</span><span>›</span><strong>{telaAtual(pathname)}</strong></div>
        <div className="top-spacer" />
        <time className="top-date" dateTime={new Date().toISOString().slice(0, 10)}>{dataAtual}</time>
        <div className="userbox"><div className="avatar">{iniciais(nome)}</div><div><div className="user-name">{nome}</div><div className="user-role">{papel}</div></div></div>
        <form action={sair}><button className="text-button" type="submit">Sair</button></form>
      </header>
      <div className={`layout ${mobileMenu ? "mobile-open" : ""}`}>
        <aside className="sidebar">
          <div className="side-label">FLUXO DE PEDIDOS</div>
          {nomesDasTelas.map((tela) => <Nav key={tela.href} {...tela} />)}
          <div className="sidebar-bottom"><small>Acre Fardas · Painel de produção</small></div>
        </aside>
        <main className="main">{children}</main>
      </div>
    </>
  );
}
