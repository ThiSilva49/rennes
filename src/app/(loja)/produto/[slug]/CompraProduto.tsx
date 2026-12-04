'use client';

import { useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { Check, Minus, Plus } from 'lucide-react';
import type { Produto } from '@/lib/types';
import { brl, COR_UNICA, estoqueBaixo, ordenarTamanhos, precoFinal } from '@/lib/utils';
import { ImagemProduto } from '@/components/ImagemProduto';
import { useCarrinho } from '@/components/CarrinhoProvider';
import { Inclinacao } from '@/components/Inclinacao';
import { voarParaSacola } from '@/lib/animacoes';

export function CompraProduto({ produto }: { produto: Produto }) {
  const { adicionar } = useCarrinho();
  const variacoes = produto.variacoes ?? [];
  const cores = Array.from(new Set(variacoes.map((v) => v.cor)));
  const tamanhos = ordenarTamanhos(Array.from(new Set(variacoes.map((v) => v.tamanho))));

  const [foto, setFoto] = useState(0);
  const [cor, setCor] = useState(cores.find((c) => variacoes.some((v) => v.cor === c && v.estoque > 0)) ?? cores[0]);
  const [tamanho, setTamanho] = useState<string | null>(produto.tamanho_unico ? tamanhos[0] : null);
  const [qtd, setQtd] = useState(1);
  const [adicionado, setAdicionado] = useState(false);
  const fotoRef = useRef<HTMLDivElement>(null);

  const variacao = useMemo(
    () => variacoes.find((v) => v.cor === cor && v.tamanho === tamanho) ?? null,
    [variacoes, cor, tamanho],
  );
  const estoqueDe = (t: string) => variacoes.find((v) => v.cor === cor && v.tamanho === t)?.estoque ?? 0;
  const mostrarCores = !(cores.length === 1 && cores[0] === COR_UNICA);
  const promo = produto.preco_promocional != null && produto.preco_promocional < produto.preco;
  const preco = precoFinal(produto);
  const disponivel = variacao !== null && variacao.estoque > 0;

  let rotuloBotao: React.ReactNode = 'Adicionar à sacola';
  if (adicionado) rotuloBotao = <><Check className="h-4 w-4" /> Adicionado</>;
  else if (!tamanho) rotuloBotao = 'Escolha um tamanho';

  function adicionarAoCarrinho() {
    if (!variacao || !disponivel) return;
    adicionar({
      variacao_id: variacao.id,
      produto_id: produto.id,
      slug: produto.slug,
      nome: produto.nome,
      imagem: produto.imagens[0] ?? null,
      tamanho: variacao.tamanho,
      cor: variacao.cor,
      preco,
      quantidade: qtd,
      estoque: variacao.estoque,
    });
    voarParaSacola(fotoRef.current);
    setAdicionado(true);
    setTimeout(() => setAdicionado(false), 2500);
  }

  return (
    <div className="grid gap-10 md:grid-cols-2">
      <div>
        <Inclinacao className="aspect-[3/4]">
          <div ref={fotoRef} className="h-full overflow-hidden rounded-[28px] bg-white shadow-peca">
            <div key={foto} className="entra h-full"><ImagemProduto src={produto.imagens[foto]} alt={produto.nome} /></div>
          </div>
        </Inclinacao>
        {produto.imagens.length > 1 && (
          <div className="mt-3 grid grid-cols-5 gap-2">
            {produto.imagens.map((img, i) => (
              <button key={img} onClick={() => setFoto(i)} className={`aspect-square overflow-hidden rounded-lg border-2 ${i === foto ? 'border-hibisco' : 'border-transparent'}`}>
                <ImagemProduto src={img} alt={`${produto.nome} ${i + 1}`} />
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="md:pt-4">
        <h1 className="text-6xl md:text-7xl">{produto.nome}</h1>
        <div className="mt-4 flex items-baseline gap-3">
          <span className={`font-display text-4xl font-extrabold ${promo ? 'text-hibisco' : ''}`}>{brl(preco)}</span>
          {promo && <span className="text-ameixa/40 line-through">{brl(produto.preco)}</span>}
        </div>
        <p className="mt-1 text-sm text-ameixa-suave">ou 3x de {brl(preco / 3)} sem juros no cartão</p>

        {mostrarCores && (
          <div className="mt-8">
            <p className="label">Cor: <span className="normal-case text-ameixa">{cor}</span></p>
            <div className="flex flex-wrap gap-2">
              {cores.map((c) => (
                <button key={c} onClick={() => { setCor(c); setQtd(1); }}
                  className={`rounded-full border-2 px-4 py-2 text-sm font-medium ${c === cor ? 'border-ameixa bg-ameixa text-white' : 'border-ameixa/20 hover:border-ameixa'}`}>
                  {c}
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="mt-6">
          {produto.tamanho_unico ? (
            <p className="label">Tamanho: <span className="normal-case text-ameixa">Único</span></p>
          ) : (
            <>
              <p className="label">Tamanho</p>
              <div className="flex flex-wrap gap-2">
                {tamanhos.map((t) => {
                  const sem = estoqueDe(t) <= 0;
                  return (
                    <button key={t} disabled={sem} onClick={() => { setTamanho(t); setQtd(1); }}
                      className={`h-12 min-w-12 rounded-xl border-2 px-3 text-sm font-semibold ${t === tamanho ? 'border-ameixa bg-ameixa text-white' : 'border-ameixa/20 hover:border-ameixa'} disabled:cursor-not-allowed disabled:text-ameixa/25 disabled:line-through`}>
                      {t}
                    </button>
                  );
                })}
              </div>
            </>
          )}
          {variacao && estoqueBaixo(variacao.estoque) && (
            <p className="mt-2 text-sm text-hibisco">Só {variacao.estoque} {variacao.estoque === 1 ? 'peça' : 'peças'} em estoque!</p>
          )}
          {variacao && !disponivel && <p className="mt-2 text-sm text-ameixa-suave">Esgotado nesta combinação.</p>}
        </div>

        <div className="mt-8 flex gap-3">
          <div className="flex items-center rounded-full border border-ameixa/20">
            <button onClick={() => setQtd((q) => Math.max(1, q - 1))} className="p-3" aria-label="Diminuir"><Minus className="h-4 w-4" /></button>
            <span className="w-6 text-center text-sm">{qtd}</span>
            <button onClick={() => setQtd((q) => Math.min(variacao?.estoque ?? 1, q + 1))} className="p-3" aria-label="Aumentar"><Plus className="h-4 w-4" /></button>
          </div>
          <button onClick={adicionarAoCarrinho} disabled={!disponivel} className="btn-primario flex-1">
            {rotuloBotao}
          </button>
        </div>
        {adicionado && <Link href="/carrinho" className="entra mt-3 block text-center text-sm text-hibisco underline">Ir para a sacola</Link>}

        {produto.descricao && (
          <div className="mt-10 border-t border-ameixa/10 pt-6">
            <p className="font-display text-2xl font-extrabold">Sobre a peça</p>
            <p className="whitespace-pre-line leading-relaxed text-ameixa-suave">{produto.descricao}</p>
          </div>
        )}
      </div>
    </div>
  );
}
