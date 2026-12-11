import type { Metadata } from "next";
import "./globals.css";
import "./orders.css";

export const metadata: Metadata = {
  title: "Acre Fardas | Painel de produção",
  description: "Painel local de gestão de pedidos da Acre Fardas",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="pt-BR"><body>{children}</body></html>;
}
