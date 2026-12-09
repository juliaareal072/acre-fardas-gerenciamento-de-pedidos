import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Acre Fardas | Gestão de pedidos",
  description: "Gestão interna de pedidos e produção da Acre Fardas.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="pt-BR"><body>{children}</body></html>;
}
