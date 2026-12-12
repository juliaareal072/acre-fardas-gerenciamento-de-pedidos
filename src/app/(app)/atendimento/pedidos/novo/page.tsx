import { redirect } from "next/navigation";

export default function NovoPedidoPage() {
  redirect("/atendimento/pedidos?modal=nova");
}
