import { Suspense } from "react";
import { PageHeader } from "@/components/ui";
import { consultarQuadro } from "./consulta";
import { hojeNoAcre, type FiltroEtapa } from "./quadro";
import { Quadro } from "./quadro-pedidos";
import styles from "./quadro.module.css";

async function Resultado({ etapa }: { etapa: FiltroEtapa }) {
  const { ordens, falha } = await consultarQuadro();
  if (!ordens) {
    return (
      <div className={styles.aviso} role="alert">
        {falha === "acesso" ? "Você não tem permissão para consultar o quadro." :
          "Não foi possível carregar as OS. Atualize a página para tentar novamente."}
      </div>
    );
  }
  return <Quadro key={etapa} ordens={ordens} inicial={etapa} hoje={hojeNoAcre()} />;
}

export default function PaginaQuadro({ etapa = "" }: { etapa?: FiltroEtapa }) {
  return (
    <div className={styles.quadro}>
      <PageHeader eyebrow="PRODUÇÃO" title="Quadro de pedidos"
        subtitle="Acompanhe todas as OS em aberto. Uma OS aparece em mais de uma coluna quando há peças em etapas diferentes." />
      <Suspense fallback={<p className={styles.aviso} role="status">Carregando ordens de serviço…</p>}>
        <Resultado etapa={etapa} />
      </Suspense>
    </div>
  );
}
