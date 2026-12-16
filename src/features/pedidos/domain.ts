export type ItemPedido = {
  tecidoId: string;
  corId: string;
  golaId: string;
  mangaId: string;
  tipoEstampaId: string;
  modeloId: string;
  tamanhoId: string;
  quantidade: number;
};

export function calcularTotalPecas(itens: ReadonlyArray<Pick<ItemPedido, "quantidade">>): number {
  return itens.reduce((total, item) => total + item.quantidade, 0);
}

export function validarQuantidade(quantidade: number): boolean {
  return Number.isInteger(quantidade) && quantidade >= 1;
}

export function validarItensParaFormalizacao(itens: ItemPedido[]): boolean {
  return itens.length > 0 && itens.every((item) =>
    Boolean(
      item.tecidoId
      && item.corId
      && item.golaId
      && item.mangaId
      && item.tipoEstampaId
      && item.modeloId
      && item.tamanhoId
      && validarQuantidade(item.quantidade),
    ),
  );
}
