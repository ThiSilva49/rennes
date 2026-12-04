import Link from 'next/link';
import { Plus } from 'lucide-react';
import { CAMPOS_PRODUTO } from '@/lib/consultas';
import { createClient } from '@/lib/supabase/server';
import type { Produto } from '@/lib/types';
import { brl, ESTOQUE_BAIXO, TAMANHO_UNICO } from '@/lib/utils';
import { ImagemProduto } from '@/components/ImagemProduto';

function classeEstoque(estoque: number) {
  if (estoque === 0) return 'text-red-600';
  if (estoque <= ESTOQUE_BAIXO) return 'text-amber-600';
  return '';
}

export default async function ListaProdutos() {
  const { data } = await createClient()
    .from('produtos')
    .select(CAMPOS_PRODUTO)
    .order('created_at', { ascending: false });
  const produtos = (data as Produto[]) ?? [];

  return (
    <>
      <div className="mb-8 flex items-center justify-between">
        <h1 className="text-4xl">Produtos</h1>
        <Link href="/admin/produtos/novo" className="btn-primario"><Plus className="h-4 w-4" /> Novo produto</Link>
      </div>

      {produtos.length === 0 ? (
        <div className="card p-10 text-center text-ameixa-suave">Nenhum produto ainda. Cadastre o primeiro!</div>
      ) : (
        <div className="card overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-lilas/50 text-left text-xs text-ameixa-suave">
              <tr>
                <th className="p-3">Produto</th>
                <th className="hidden p-3 md:table-cell">Categoria</th>
                <th className="p-3">Preço</th>
                <th className="hidden p-3 sm:table-cell">Tamanhos</th>
                <th className="p-3">Estoque</th>
                <th className="hidden p-3 sm:table-cell">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-ameixa/5">
              {produtos.map((p) => {
                const variacoes = p.variacoes ?? [];
                const estoque = variacoes.reduce((s, v) => s + v.estoque, 0);
                const tamanhos = p.tamanho_unico ? TAMANHO_UNICO : Array.from(new Set(variacoes.map((v) => v.tamanho))).join(', ');
                return (
                  <tr key={p.id} className="hover:bg-nevoa">
                    <td className="p-3">
                      <Link href={`/admin/produtos/${p.id}`} className="flex items-center gap-3">
                        <div className="h-14 w-11 shrink-0 overflow-hidden rounded-md"><ImagemProduto src={p.imagens[0]} alt="" /></div>
                        <span className="font-medium hover:text-hibisco">{p.nome}</span>
                      </Link>
                    </td>
                    <td className="hidden p-3 text-ameixa-suave md:table-cell">{p.categorias?.nome ?? '—'}</td>
                    <td className="p-3">
                      {brl(p.preco_promocional ?? p.preco)}
                      {p.preco_promocional != null && <span className="block text-xs text-ameixa/40 line-through">{brl(p.preco)}</span>}
                    </td>
                    <td className="hidden p-3 text-ameixa-suave sm:table-cell">{tamanhos || '—'}</td>
                    <td className={`p-3 ${classeEstoque(estoque)}`}>{estoque} un.</td>
                    <td className="hidden p-3 sm:table-cell">
                      <span className={`rounded-full px-2.5 py-1 text-xs ${p.ativo ? 'bg-emerald-100 text-emerald-800' : 'bg-stone-200 text-stone-600'}`}>
                        {p.ativo ? 'No site' : 'Oculto'}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
