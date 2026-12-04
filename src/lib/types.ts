export type Categoria = { id: number; nome: string; slug: string };

export type Variacao = {
  id: number;
  produto_id: number;
  tamanho: string;
  cor: string;
  estoque: number;
};

export type Produto = {
  id: number;
  nome: string;
  slug: string;
  descricao: string | null;
  preco: number;
  preco_promocional: number | null;
  categoria_id: number | null;
  imagens: string[];
  tamanho_unico: boolean;
  ativo: boolean;
  destaque: boolean;
  created_at: string;
  categorias?: Categoria | null;
  variacoes?: Variacao[];
};

export type ItemCarrinho = {
  variacao_id: number;
  produto_id: number;
  slug: string;
  nome: string;
  imagem: string | null;
  tamanho: string;
  cor: string;
  preco: number;
  quantidade: number;
  estoque: number;
};

export type Pedido = {
  id: number;
  cliente_nome: string;
  cliente_telefone: string;
  cliente_email: string | null;
  endereco: string | null;
  forma_entrega: string;
  forma_pagamento: string;
  observacoes: string | null;
  status: StatusPedido;
  total: number;
  created_at: string;
  itens_pedido?: {
    id: number;
    nome_produto: string;
    tamanho: string;
    cor: string;
    quantidade: number;
    preco_unitario: number;
  }[];
};

export type StatusPedido = 'pendente' | 'confirmado' | 'enviado' | 'entregue' | 'cancelado';

// Variação com o produto embutido (variacoes.produto_id é NOT NULL)
export type VariacaoComProduto = Omit<Variacao, 'produto_id'> & {
  produtos: { id: number; nome: string };
};
