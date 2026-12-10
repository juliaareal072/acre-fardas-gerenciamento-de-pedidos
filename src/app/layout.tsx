import type { Metadata } from "next";
// @ts-ignore - Global styles are handled by Next.js.
import "./globals.css";

export const metadata: Metadata = {
  title: "Acre Fardas | Painel de produção",
  description: "Painel local de gestão de pedidos da Acre Fardas",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="pt-BR"><body>{children}</body></html>;
}
