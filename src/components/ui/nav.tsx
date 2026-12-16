"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { usePerfil } from "@/components/permission-provider";
import { podeAcessarRota } from "@/lib/permissoes";

export function rotaAtiva(pathname: string, href: string) {
  if (href === "/acompanhamento" && pathname.startsWith("/acompanhamento/apontamentos")) return false;
  return pathname === href || pathname.startsWith(`${href}/`);
}

type Props = { href: string; label: string; icon?: string; imagem?: string };

export function Nav({ href, label, icon, imagem }: Props) {
  const pathname = usePathname();
  const perfil = usePerfil();
  if (!podeAcessarRota(perfil, href)) return null;
  const active = rotaAtiva(pathname, href);

  return (
    <Link className={`nav-link ${active ? "active" : ""}`} href={href} aria-current={active ? "page" : undefined}>
      <span className="ico" aria-hidden="true">
        {imagem ? (
          <Image src={imagem} width={20} height={20} alt="" unoptimized
            style={{ display: "block", objectFit: "contain", mixBlendMode: "multiply" }} />
        ) : icon}
      </span>
      <span>{label}</span>
    </Link>
  );
}
