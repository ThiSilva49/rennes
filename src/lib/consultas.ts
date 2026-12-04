// Colunas usadas nos selects do Supabase, compartilhadas entre loja e painel.
export const CAMPOS_CATEGORIA = 'id, nome, slug';
export const CAMPOS_VARIACAO = 'id, produto_id, tamanho, cor, estoque';
export const CAMPOS_PRODUTO = `*, categorias(${CAMPOS_CATEGORIA}), variacoes(${CAMPOS_VARIACAO})`;
export const CAMPOS_PRODUTO_ADMIN = `*, variacoes(${CAMPOS_VARIACAO})`;
export const CAMPOS_VARIACAO_COM_PRODUTO = 'id, tamanho, cor, estoque, produtos(id, nome)';
export const CAMPOS_PEDIDO = '*, itens_pedido(id, nome_produto, tamanho, cor, quantidade, preco_unitario)';
