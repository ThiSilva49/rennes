import Link from 'next/link';
import { buscarCategorias, buscarProdutos } from '@/lib/loja';
import { classeFiltro, ordenarTamanhos, precoFinal } from '@/lib/utils';
import { CardProduto } from '@/components/CardProduto';
import { Revelar } from '@/components/Revelar';

export const dynamic = 'force-dynamic';

type Params = { categoria?: string; tamanho?: string; q?: string; ordem?: string };

export default async function Produtos({ searchParams }: { searchParams: Params }) {
  const [todos, categorias] = await Promise.all([buscarProdutos(), buscarCategorias()]);
  const { categoria, tamanho, q, ordem } = searchParams;

  const tamanhos = ordenarTamanhos(
    Array.from(new Set(todos.flatMap((p) => (p.variacoes ?? []).map((v) => v.tamanho)))),
  );

  let produtos = todos.filter((p) => {
    if (categoria && p.categorias?.slug !== categoria) return false;
    if (tamanho && !(p.variacoes ?? []).some((v) => v.tamanho === tamanho && v.estoque > 0)) return false;
    if (q && !`${p.nome} ${p.descricao ?? ''}`.toLowerCase().includes(q.toLowerCase())) return false;
    return true;
  });

  if (ordem === 'menor-preco') produtos = [...produtos].sort((a, b) => precoFinal(a) - precoFinal(b));
  if (ordem === 'maior-preco') produtos = [...produtos].sort((a, b) => precoFinal(b) - precoFinal(a));

  function link(mudanca: Partial<Params>) {
    const p = new URLSearchParams();
    const final = { categoria, tamanho, q, ordem, ...mudanca };
    Object.entries(final).forEach(([k, v]) => v && p.set(k, v));
    return `/produtos${p.toString() ? `?${p}` : ''}`;
  }

  const chip = (ativo: boolean) => classeFiltro(ativo, 'transition');

  const titulo = categorias.find((c) => c.slug === categoria)?.nome ?? 'Todos os produtos';

  return (
    <div className="mx-auto max-w-7xl px-5 py-12">
      <h1 className="text-5xl">{titulo}</h1>

      <div className="mt-8 space-y-4 border-y border-ameixa/10 py-6">
        <form action="/produtos" className="flex gap-2">
          {categoria && <input type="hidden" name="categoria" value={categoria} />}
          <input name="q" defaultValue={q} placeholder="Buscar peça..." className="input max-w-xs" />
          <button className="btn-secundario py-2">Buscar</button>
        </form>
        <div className="flex flex-wrap gap-2">
          <Link href={link({ categoria: undefined })} className={chip(!categoria)}>Todas</Link>
          {categorias.map((c) => (
            <Link key={c.id} href={link({ categoria: c.slug })} className={chip(categoria === c.slug)}>{c.nome}</Link>
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <span className="label mb-0 mr-2">Tamanho</span>
          <Link href={link({ tamanho: undefined })} className={chip(!tamanho)}>Todos</Link>
          {tamanhos.map((t) => (
            <Link key={t} href={link({ tamanho: t })} className={chip(tamanho === t)}>{t}</Link>
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <span className="label mb-0 mr-2">Ordenar</span>
          <Link href={link({ ordem: undefined })} className={chip(!ordem || ordem === 'novidades')}>Novidades</Link>
          <Link href={link({ ordem: 'menor-preco' })} className={chip(ordem === 'menor-preco')}>Menor preço</Link>
          <Link href={link({ ordem: 'maior-preco' })} className={chip(ordem === 'maior-preco')}>Maior preço</Link>
        </div>
      </div>

      <p className="mt-6 text-sm text-ameixa-suave">{produtos.length} {produtos.length === 1 ? 'peça' : 'peças'}</p>

      {produtos.length === 0 ? (
        <p className="py-20 text-center text-ameixa-suave">Nenhuma peça encontrada com esses filtros.</p>
      ) : (
        <Revelar key={JSON.stringify(searchParams)} className="mt-6 grid grid-cols-2 gap-x-5 gap-y-10 md:grid-cols-4">
          {produtos.map((p, i) => (
            <div key={p.id} style={{ '--i': i % 4 } as React.CSSProperties}><CardProduto produto={p} /></div>
          ))}
        </Revelar>
      )}
    </div>
  );
}
