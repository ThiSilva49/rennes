import { CAMPOS_VARIACAO_COM_PRODUTO } from '@/lib/consultas';
import { createClient } from '@/lib/supabase/server';
import type { VariacaoComProduto } from '@/lib/types';
import { TabelaEstoque, type LinhaEstoque } from '@/components/admin/TabelaEstoque';

export default async function Estoque() {
  const { data } = await createClient()
    .from('variacoes')
    .select(CAMPOS_VARIACAO_COM_PRODUTO)
    .order('produto_id')
    .order('tamanho');

  const variacoes = (data as VariacaoComProduto[] | null) ?? [];
  const linhas: LinhaEstoque[] = variacoes.map((v) => ({
    id: v.id, tamanho: v.tamanho, cor: v.cor, estoque: v.estoque,
    produto_id: v.produtos?.id, produto: v.produtos?.nome ?? '—',
  }));

  return (
    <>
      <h1 className="mb-2 text-4xl">Estoque</h1>
      <p className="mb-8 text-sm text-ameixa-suave">Ajuste a quantidade de cada tamanho e cor. Pedidos feitos no site baixam o estoque automaticamente.</p>
      <TabelaEstoque linhas={linhas} />
    </>
  );
}
