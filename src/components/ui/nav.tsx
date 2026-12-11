"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { usePerfil } from "@/components/permission-provider";
import { podeAcessarRota } from "@/lib/permissoes";

export function Nav({ href, label, icon }: { href: string; label: string; icon: string }) {
  const pathname = usePathname();
  const perfil = usePerfil();
  if (!podeAcessarRota(perfil, href)) return null;
  const active = pathname === href || pathname.startsWith(`${href}/`);

  return <Link className={`nav-link ${active ? "active" : ""}`} href={href}><span className="ico" aria-hidden="true">{icon}</span><span>{label}</span></Link>;
}
