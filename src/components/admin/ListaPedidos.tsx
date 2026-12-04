'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { MessageCircle } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import type { Pedido, StatusPedido } from '@/lib/types';
import { brl, classeFiltro, dataBR, descreverVariacao, FORMA_PAGAMENTO_LABEL, STATUS_COR, STATUS_LABEL } from '@/lib/utils';

export function ListaPedidos({ pedidos }: { pedidos: Pedido[] }) {
  const router = useRouter();
  const [filtro, setFiltro] = useState<string>('todos');
  const [aberto, setAberto] = useState<number | null>(null);

  async function mudarStatus(id: number, status: StatusPedido) {
    if (status === 'cancelado' && !confirm('Cancelar o pedido? As peças voltam para o estoque.')) return;
    const { error } = await createClient().rpc('atualizar_status_pedido', { p_pedido_id: id, p_status: status });
    if (error) return alert(error.message);
    router.refresh();
  }

  const visiveis = filtro === 'todos' ? pedidos : pedidos.filter((p) => p.status === filtro);

  return (
    <>
      <div className="mb-4 flex flex-wrap gap-2">
        <button onClick={() => setFiltro('todos')} className={classeFiltro(filtro === 'todos')}>Todos ({pedidos.length})</button>
        {Object.keys(STATUS_LABEL).map((s) => (
          <button key={s} onClick={() => setFiltro(s)} className={classeFiltro(filtro === s)}>
            {STATUS_LABEL[s]} ({pedidos.filter((p) => p.status === s).length})
          </button>
        ))}
      </div>

      <div className="space-y-3">
        {visiveis.map((p) => (
          <div key={p.id} className="card overflow-hidden">
            <button onClick={() => setAberto(aberto === p.id ? null : p.id)} className="flex w-full flex-wrap items-center gap-x-6 gap-y-2 p-4 text-left text-sm hover:bg-nevoa">
              <span className="font-medium">#{p.id}</span>
              <span className="flex-1">{p.cliente_nome}</span>
              <span className="text-ameixa-suave">{dataBR(p.created_at)}</span>
              <span className="font-medium">{brl(p.total)}</span>
              <span className={`rounded-full px-2.5 py-1 text-xs ${STATUS_COR[p.status]}`}>{STATUS_LABEL[p.status]}</span>
            </button>
            {aberto === p.id && (
              <div className="grid gap-6 border-t border-ameixa/10 bg-nevoa/50 p-5 text-sm md:grid-cols-2">
                <div>
                  <p className="label">Itens</p>
                  <ul className="space-y-1">
                    {p.itens_pedido?.map((i) => (
                      <li key={i.id} className="flex justify-between gap-4">
                        <span>{i.quantidade}x {i.nome_produto} <span className="text-ameixa-suave">({descreverVariacao(i.tamanho, i.cor)})</span></span>
                        <span>{brl(i.quantidade * i.preco_unitario)}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="space-y-1">
                  <p className="label">Cliente</p>
                  <p>{p.cliente_nome}</p><p>{p.cliente_telefone}</p>
                  {p.cliente_email && <p>{p.cliente_email}</p>}
                  <p>{p.forma_entrega === 'entrega' ? `Entrega: ${p.endereco}` : 'Retirada na loja'}, {FORMA_PAGAMENTO_LABEL[p.forma_pagamento] ?? p.forma_pagamento}</p>
                  {p.observacoes && <p className="italic text-ameixa-suave">“{p.observacoes}”</p>}
                  <div className="flex flex-wrap items-center gap-3 pt-3">
                    <select value={p.status} disabled={p.status === 'cancelado'} onChange={(e) => mudarStatus(p.id, e.target.value as StatusPedido)} className="input w-auto">
                      {Object.entries(STATUS_LABEL).map(([v, r]) => <option key={v} value={v}>{r}</option>)}
                    </select>
                    <a href={`https://wa.me/55${p.cliente_telefone.replace(/\D/g, '').replace(/^55/, '')}`} target="_blank" rel="noreferrer"
                      className="flex items-center gap-1.5 text-emerald-700 hover:underline">
                      <MessageCircle className="h-4 w-4" /> Falar com cliente
                    </a>
                  </div>
                </div>
              </div>
            )}
          </div>
        ))}
        {visiveis.length === 0 && <div className="card p-10 text-center text-ameixa-suave">Nenhum pedido.</div>}
      </div>
    </>
  );
}
