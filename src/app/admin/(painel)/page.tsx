import Link from 'next/link';
import { AlertTriangle } from 'lucide-react';
import { CAMPOS_VARIACAO_COM_PRODUTO } from '@/lib/consultas';
import { createClient } from '@/lib/supabase/server';
import type { VariacaoComProduto } from '@/lib/types';
import { descreverVariacao, ESTOQUE_BAIXO } from '@/lib/utils';
import { GraficoDiario, GraficoBarras } from '@/components/admin/Graficos';
import { Contador } from '@/components/Contador';

type Relatorio = {
  faturamento: number; pedidos: number; pecas: number; ticket_medio: number;
  por_dia: { dia: string; total: number }[];
  mais_vendidos: { nome: string; quantidade: number; total: number }[];
  por_categoria: { nome: string; total: number }[];
};

const PERIODOS = [7, 30, 90];

const RELATORIO_VAZIO: Relatorio = { faturamento: 0, pedidos: 0, pecas: 0, ticket_medio: 0, por_dia: [], mais_vendidos: [], por_categoria: [] };

export default async function Relatorios({ searchParams }: { searchParams: { dias?: string } }) {
  const dias = PERIODOS.includes(Number(searchParams.dias)) ? Number(searchParams.dias) : 30;
  const supabase = createClient();
  const [{ data }, { data: dadosBaixo }, { count: pendentes }] = await Promise.all([
    supabase.rpc('relatorio_vendas', { p_dias: dias }),
    supabase.from('variacoes').select(CAMPOS_VARIACAO_COM_PRODUTO).lte('estoque', ESTOQUE_BAIXO).order('estoque').limit(8),
    supabase.from('pedidos').select('id', { count: 'exact', head: true }).eq('status', 'pendente'),
  ]);
  const r = (data as Relatorio | null) ?? RELATORIO_VAZIO;
  const baixo = (dadosBaixo as VariacaoComProduto[] | null) ?? [];

  const kpis = [
    { rotulo: 'Faturamento', valor: Number(r.faturamento), moeda: true },
    { rotulo: 'Pedidos', valor: Number(r.pedidos), moeda: false },
    { rotulo: 'Peças vendidas', valor: Number(r.pecas), moeda: false },
    { rotulo: 'Ticket médio', valor: Number(r.ticket_medio), moeda: true },
  ];

  return (
    <>
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-4xl">Relatórios</h1>
        <div className="flex gap-1 rounded-full border border-ameixa/15 bg-white p-1">
          {PERIODOS.map((d) => (
            <Link key={d} href={`/admin?dias=${d}`} className={`rounded-full px-4 py-1.5 text-sm ${d === dias ? 'bg-ameixa text-white' : 'hover:bg-lilas'}`}>
              {d} dias
            </Link>
          ))}
        </div>
      </div>

      {!!pendentes && (
        <Link href="/admin/pedidos" className="mb-6 flex items-center gap-3 rounded-xl bg-amber-50 p-4 text-sm text-amber-900 hover:bg-amber-100">
          <AlertTriangle className="h-4 w-4" /> Você tem {pendentes} {pendentes === 1 ? 'pedido pendente' : 'pedidos pendentes'} para confirmar.
        </Link>
      )}

      <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
        {kpis.map((k, i) => (
          <div key={k.rotulo} style={{ '--atraso': `${i * 80}ms` } as React.CSSProperties} className="entra card min-w-0 p-5 [container-type:inline-size]">
            <p className="text-xs text-ameixa-suave">{k.rotulo}</p>
            <p className="mt-1 whitespace-nowrap font-display text-[clamp(1.25rem,13cqi,2.75rem)] sm:text-[clamp(1.5rem,17cqi,2.9rem)] font-extrabold leading-none tabular-nums"><Contador valor={k.valor} moeda={k.moeda} /></p>
          </div>
        ))}
      </div>

      <section className="card mt-6 p-6">
        <h2 className="mb-4 text-2xl">Faturamento por dia</h2>
        <GraficoDiario dados={r.por_dia} />
      </section>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <section className="card p-6">
          <h2 className="mb-4 text-2xl">Mais vendidos</h2>
          {r.mais_vendidos.length ? (
            <GraficoBarras dados={r.mais_vendidos.map((m) => ({ nome: m.nome, valor: Number(m.quantidade) }))} unidade="peças" />
          ) : <p className="py-10 text-center text-sm text-ameixa-suave">Sem vendas no período.</p>}
        </section>
        <section className="card p-6">
          <h2 className="mb-4 text-2xl">Vendas por categoria</h2>
          {r.por_categoria.length ? (
            <GraficoBarras dados={r.por_categoria.map((c) => ({ nome: c.nome, valor: Number(c.total) }))} moeda />
          ) : <p className="py-10 text-center text-sm text-ameixa-suave">Sem vendas no período.</p>}
        </section>
      </div>

      <section className="card mt-6 p-6">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-2xl">Estoque baixo</h2>
          <Link href="/admin/estoque" className="text-sm text-hibisco hover:underline">Ver estoque</Link>
        </div>
        {baixo.length === 0 ? (
          <p className="text-sm text-ameixa-suave">Tudo certo com o estoque.</p>
        ) : (
          <ul className="divide-y divide-ameixa/5 text-sm">
            {baixo.map((v) => (
              <li key={v.id} className="flex justify-between py-2.5">
                <span>{v.produtos?.nome} <span className="ml-1 text-ameixa-suave">{descreverVariacao(v.tamanho, v.cor)}</span></span>
                <span className={v.estoque === 0 ? 'font-medium text-red-600' : 'text-amber-700'}>{v.estoque === 0 ? 'Esgotado' : `${v.estoque} un.`}</span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  );
}
