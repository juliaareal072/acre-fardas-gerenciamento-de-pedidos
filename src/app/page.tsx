const areas = ["Atendimento", "Corte", "Sublimação", "Confecção"];

export default function Home() {
  return (
    <main className="shell">
      <header className="topbar"><a className="brand" href="#">acre<span>.</span>fardas</a><span className="badge">SISTEMA INTERNO</span></header>
      <section className="hero">
        <p className="eyebrow">GESTÃO DE PEDIDOS E PRODUÇÃO</p>
        <h1>Da entrada do pedido<br />à <span>entrega final.</span></h1>
        <p className="intro">Uma visão clara do trabalho, conectando cada etapa da produção em um só lugar.</p>
        <a className="button" href="#areas">Acessar sistema <span aria-hidden="true">→</span></a>
      </section>
      <section className="areas" id="areas"><div><p className="eyebrow">FLUXO DE TRABALHO</p><h2>Feito para o ritmo da fábrica.</h2></div>
        <div className="area-list">{areas.map((area, index) => <div className="area" key={area}><span>0{index + 1}</span><strong>{area}</strong><span aria-hidden="true">↗</span></div>)}</div>
      </section>
      <footer><span>ACRE FARDAS</span><span>Pedidos, produção e prazos em sintonia.</span></footer>
    </main>
  );
}
