import Link from 'next/link';
import type { Produto } from '@/lib/types';
import { COR_UNICA } from '@/lib/utils';
import { ImagemProduto } from './ImagemProduto';
import { Etiqueta } from './Etiqueta';

export function CardProduto({ produto }: { produto: Produto }) {
  const variacoes = produto.variacoes ?? [];
  const esgotado = variacoes.every((v) => v.estoque <= 0);
  const cores = Array.from(new Set(variacoes.map((v) => v.cor))).filter((c) => c !== COR_UNICA);

  return (
    <Link href={`/produto/${produto.slug}`} className="group block">
      <div className="relative aspect-[3/4] overflow-hidden rounded-[22px] bg-white shadow-peca">
        <div className={`h-full transition duration-500 group-hover:scale-[1.03] ${esgotado ? 'opacity-50 grayscale' : ''}`}>
          <ImagemProduto src={produto.imagens?.[0]} alt={produto.nome} />
        </div>
        <Etiqueta
          preco={produto.preco}
          promocional={produto.preco_promocional}
          className="absolute bottom-3 right-3 origin-left rotate-[-5deg] transition-transform duration-300 group-hover:rotate-[3deg]"
        />
        {esgotado && <span className="absolute left-3 top-3 rounded-full bg-ameixa px-3 py-1 text-xs font-semibold text-white">Esgotado</span>}
      </div>
      <h3 className="mt-3 font-sans text-[15px] font-semibold leading-snug group-hover:text-hibisco">{produto.nome}</h3>
      <p className="text-sm text-ameixa-suave">
        {produto.tamanho_unico ? 'Tamanho único' : `${cores.length || 1} ${cores.length > 1 ? 'cores' : 'cor'}`}
      </p>
    </Link>
  );
}
