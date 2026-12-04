'use client';

import { useState, useTransition } from 'react';
import Link from 'next/link';
import { MessageCircle, Minus, Plus, Trash2 } from 'lucide-react';
import { useCarrinho } from '@/components/CarrinhoProvider';
import { ImagemProduto } from '@/components/ImagemProduto';
import { brl, COR_UNICA, descreverVariacao, FORMA_PAGAMENTO_LABEL, linkWhatsApp } from '@/lib/utils';
import { finalizarPedido, type DadosCliente } from './actions';

export default function Carrinho() {
  const { itens, alterarQuantidade, remover, limpar, subtotal } = useCarrinho();
  const [cliente, setCliente] = useState<DadosCliente>({
    nome: '', telefone: '', email: '', endereco: '', forma_entrega: 'retirada', forma_pagamento: 'pix', observacoes: '',
  });
  const [erro, setErro] = useState<string | null>(null);
  const [concluido, setConcluido] = useState<{ id: number; mensagem: string } | null>(null);
  const [enviando, iniciar] = useTransition();

  const set = (campo: keyof DadosCliente) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
    setCliente((c) => ({ ...c, [campo]: e.target.value }));

  function enviar(e: React.FormEvent) {
    e.preventDefault();
    setErro(null);
    iniciar(async () => {
      const r = await finalizarPedido(cliente, itens.map((i) => ({ variacao_id: i.variacao_id, quantidade: i.quantidade })));
      if (!r.ok) return setErro(r.erro);

      const linhas = itens.map((i) => `• ${i.quantidade}x ${i.nome} (${descreverVariacao(i.tamanho, i.cor)}) — ${brl(i.preco * i.quantidade)}`);
      const mensagem = [
        `Olá! Fiz o pedido *#${r.pedidoId}* pelo site da Lennes:`,
        ...linhas,
        cliente.forma_entrega === 'entrega' ? `Entrega em: ${cliente.endereco}` : 'Retirada na loja',
        `*Total: ${brl(subtotal)}*`,
        `Pagamento: ${FORMA_PAGAMENTO_LABEL[cliente.forma_pagamento]}`,
        `Nome: ${cliente.nome}`,
      ].join('\n');
      setConcluido({ id: r.pedidoId, mensagem });
      limpar();
    });
  }

  if (concluido) {
    return (
      <div className="mx-auto max-w-lg px-4 py-20 text-center">
        <div className="estoura mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
          <svg viewBox="0 0 24 24" className="h-10 w-10" fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
            <path className="desenha" d="M5 12.5l4.5 4.5L19 7.5" />
          </svg>
        </div>
        <h1 style={{ '--atraso': '450ms' } as React.CSSProperties} className="entra mt-6 text-5xl">Pedido #{concluido.id} recebido!</h1>
        <p className="mt-3 text-ameixa-suave">
          Suas peças já estão separadas. Envie o pedido no WhatsApp para combinar o pagamento e a entrega.
        </p>
        <a href={linkWhatsApp(concluido.mensagem)} target="_blank" rel="noreferrer" className="btn mt-8 bg-emerald-600 text-white hover:bg-emerald-700">
          <MessageCircle className="h-4 w-4" /> Enviar no WhatsApp
        </a>
        <Link href="/produtos" className="mt-4 block text-sm text-ameixa-suave underline">Continuar comprando</Link>
      </div>
    );
  }

  if (itens.length === 0) {
    return (
      <div className="mx-auto max-w-lg px-4 py-24 text-center">
        <h1 className="text-4xl">Sua sacola está vazia</h1>
        <Link href="/produtos" className="btn-primario mt-8">Ver produtos</Link>
      </div>
    );
  }

  return (
    <div className="mx-auto grid max-w-7xl gap-10 px-5 py-12 lg:grid-cols-[1fr_400px]">
      <div>
        <h1 className="text-5xl">Sacola</h1>
        <ul className="mt-8 divide-y divide-ameixa/10 border-y border-ameixa/10">
          {itens.map((i, n) => (
            <li key={i.variacao_id} style={{ '--atraso': `${n * 60}ms` } as React.CSSProperties} className="entra flex gap-4 py-5">
              <Link href={`/produto/${i.slug}`} className="h-28 w-20 shrink-0 overflow-hidden rounded-lg">
                <ImagemProduto src={i.imagem} alt={i.nome} />
              </Link>
              <div className="flex flex-1 flex-col">
                <div className="flex justify-between gap-4">
                  <div>
                    <p className="font-medium">{i.nome}</p>
                    <p className="text-sm text-ameixa-suave">
                      Tamanho {i.tamanho}{i.cor !== COR_UNICA && `, ${i.cor}`}
                    </p>
                  </div>
                  <p className="font-medium">{brl(i.preco * i.quantidade)}</p>
                </div>
                <div className="mt-auto flex items-center justify-between">
                  <div className="flex items-center rounded-full border border-ameixa/15">
                    <button onClick={() => alterarQuantidade(i.variacao_id, i.quantidade - 1)} className="p-2" aria-label="Diminuir"><Minus className="h-3.5 w-3.5" /></button>
                    <span className="w-6 text-center text-sm">{i.quantidade}</span>
                    <button onClick={() => alterarQuantidade(i.variacao_id, i.quantidade + 1)} className="p-2" aria-label="Aumentar"><Plus className="h-3.5 w-3.5" /></button>
                  </div>
                  <button onClick={() => remover(i.variacao_id)} className="text-ameixa/40 hover:text-hibisco" aria-label="Remover">
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </li>
          ))}
        </ul>
      </div>

      <form onSubmit={enviar} className="card h-fit space-y-4 p-6">
        <h2 className="text-2xl">Finalizar pedido</h2>
        <div>
          <label className="label">Nome *</label>
          <input required value={cliente.nome} onChange={set('nome')} className="input" />
        </div>
        <div>
          <label className="label">WhatsApp *</label>
          <input required value={cliente.telefone} onChange={set('telefone')} placeholder="(81) 9 9999-9999" className="input" />
        </div>
        <div>
          <label className="label">E-mail</label>
          <input type="email" value={cliente.email} onChange={set('email')} className="input" />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="label">Receber</label>
            <select value={cliente.forma_entrega} onChange={set('forma_entrega')} className="input">
              <option value="retirada">Retirar na loja</option>
              <option value="entrega">Entrega</option>
            </select>
          </div>
          <div>
            <label className="label">Pagamento</label>
            <select value={cliente.forma_pagamento} onChange={set('forma_pagamento')} className="input">
              <option value="pix">Pix</option>
              <option value="cartao">Cartão</option>
              <option value="dinheiro">Dinheiro</option>
            </select>
          </div>
        </div>
        {cliente.forma_entrega === 'entrega' && (
          <div>
            <label className="label">Endereço *</label>
            <textarea required rows={2} value={cliente.endereco} onChange={set('endereco')} className="input" />
          </div>
        )}
        <div>
          <label className="label">Observações</label>
          <textarea rows={2} value={cliente.observacoes} onChange={set('observacoes')} className="input" />
        </div>

        <dl className="space-y-1 border-t border-ameixa/10 pt-4 text-sm">
          <div className="flex justify-between"><dt className="text-ameixa-suave">Subtotal</dt><dd>{brl(subtotal)}</dd></div>
          <div className="flex justify-between"><dt className="text-ameixa-suave">Entrega</dt><dd>{cliente.forma_entrega === 'entrega' ? 'A combinar' : 'Grátis'}</dd></div>
          <div className="flex justify-between pt-2 text-lg font-medium"><dt>Total</dt><dd>{brl(subtotal)}</dd></div>
        </dl>

        {erro && <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{erro}</p>}
        <button disabled={enviando} className="btn-primario w-full">{enviando ? 'Enviando...' : 'Confirmar pedido'}</button>
      </form>
    </div>
  );
}
