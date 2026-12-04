'use server';

import { createClient } from '@/lib/supabase/server';

export type DadosCliente = {
  nome: string;
  telefone: string;
  email?: string;
  endereco?: string;
  forma_entrega: 'retirada' | 'entrega';
  forma_pagamento: 'pix' | 'cartao' | 'dinheiro';
  observacoes?: string;
};

// Envia o pedido para o banco. A função criar_pedido valida o estoque,
// usa o preço do banco (não o do navegador) e baixa o estoque.
export async function finalizarPedido(
  cliente: DadosCliente,
  itens: { variacao_id: number; quantidade: number }[],
): Promise<{ ok: true; pedidoId: number } | { ok: false; erro: string }> {
  if (!cliente.nome?.trim() || !cliente.telefone?.trim()) {
    return { ok: false, erro: 'Preencha nome e telefone.' };
  }
  if (cliente.forma_entrega === 'entrega' && !cliente.endereco?.trim()) {
    return { ok: false, erro: 'Informe o endereço de entrega.' };
  }

  const supabase = createClient();
  const { data, error } = await supabase.rpc('criar_pedido', { p_cliente: cliente, p_itens: itens });
  if (error) return { ok: false, erro: error.message };
  return { ok: true, pedidoId: data as number };
}
