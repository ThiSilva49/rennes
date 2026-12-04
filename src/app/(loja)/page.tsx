import Link from 'next/link';
import { buscarCategorias, buscarProdutos } from '@/lib/loja';
import { CardProduto } from '@/components/CardProduto';
import { Arara3D } from '@/components/Arara3D';
import { Revelar } from '@/components/Revelar';
import { TituloAnimado } from '@/components/TituloAnimado';

export const dynamic = 'force-dynamic';

const PASSOS = [
  { titulo: 'Escolha', texto: 'Separe as peças na sacola com cor e tamanho.' },
  { titulo: 'A gente separa', texto: 'Seu pedido entra na hora e as peças ficam guardadas pra você.' },
  { titulo: 'Combine no WhatsApp', texto: 'Pagamento por Pix, cartão ou dinheiro. Retire na loja ou receba em casa.' },
];

export default async function Home() {
  const [produtos, categorias] = await Promise.all([buscarProdutos(), buscarCategorias()]);
  const destaques = produtos.filter((p) => p.destaque);
  const arara = destaques.length >= 3 ? destaques : produtos;
  const novidades = produtos.slice(0, 8);

  return (
    <>
      <section className="overflow-hidden">
        <div className="mx-auto grid max-w-7xl items-center gap-4 px-5 pb-10 pt-8 lg:grid-cols-[0.9fr_1.1fr] lg:pt-4">
          <div className="relative z-10">
            <TituloAnimado texto="Roupa boa, escolhida peça por peça." className="text-[clamp(3.4rem,6.6vw,6rem)]" />
            <p style={{ '--atraso': '550ms' } as React.CSSProperties} className="entra mt-6 max-w-md text-lg leading-relaxed text-ameixa-suave">
              Vestidos, blusas e calças com o caimento conferido na loja. Peça pelo site e combine a entrega no WhatsApp.
            </p>
            <div style={{ '--atraso': '700ms' } as React.CSSProperties} className="entra mt-8 flex flex-wrap gap-3">
              <Link href="/produtos" className="btn-primario px-8 py-3.5">Ver todas as peças</Link>
              <Link href="/produtos?ordem=novidades" className="btn-secundario px-8 py-3.5">Novidades</Link>
            </div>
          </div>
          <div className="arara-entra">
            <Arara3D produtos={arara} />
            <p className="-mt-2 text-center text-sm text-ameixa-suave">Arraste a arara para ver as peças</p>
          </div>
        </div>
      </section>

      {categorias.length > 0 && (
        <section className="mx-auto max-w-7xl px-5 pt-10">
          <Revelar className="flex flex-wrap items-baseline gap-x-8 gap-y-1">
            {categorias.map((c, i) => (
              <Link key={c.id} style={{ '--i': i } as React.CSSProperties} href={`/produtos?categoria=${c.slug}`}
                className="font-display text-[clamp(2.2rem,4.5vw,3.6rem)] font-extrabold leading-tight text-ameixa-suave transition-colors hover:text-hibisco">
                {c.nome}
              </Link>
            ))}
          </Revelar>
        </section>
      )}

      <section className="mx-auto max-w-7xl px-5 pt-20">
        <div className="mb-8 flex items-end justify-between gap-4">
          <h2 className="text-6xl">Chegou agora</h2>
          <Link href="/produtos" className="pb-1 font-semibold text-hibisco hover:underline">Ver tudo</Link>
        </div>
        {novidades.length === 0 ? (
          <p className="text-ameixa-suave">As primeiras peças chegam em breve.</p>
        ) : (
          <Revelar className="grid grid-cols-2 gap-x-5 gap-y-10 md:grid-cols-4">
            {novidades.map((p, i) => (
              <div key={p.id} style={{ '--i': i % 4 } as React.CSSProperties}><CardProduto produto={p} /></div>
            ))}
          </Revelar>
        )}
      </section>

      <section className="mx-auto mt-24 max-w-7xl px-5">
        <div className="rounded-[32px] bg-lilas px-6 py-12 sm:px-12">
          <h2 className="text-5xl">Como comprar</h2>
          <ol className="mt-10 grid gap-8 sm:grid-cols-3">
            {PASSOS.map((p, i) => (
              <li key={p.titulo} className="flex gap-4">
                <span className="font-display text-6xl font-black leading-none text-hibisco">{i + 1}</span>
                <div>
                  <p className="font-display text-3xl font-extrabold leading-none">{p.titulo}</p>
                  <p className="mt-2 text-ameixa-suave">{p.texto}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>
    </>
  );
}
