'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Check, Loader2 } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { classeFiltro, estoqueBaixo } from '@/lib/utils';

export type LinhaEstoque = { id: number; produto_id: number; produto: string; tamanho: string; cor: string; estoque: number };

function classeQuantidade(estoque: number) {
  if (estoque === 0) return 'border-red-300 text-red-600';
  if (estoqueBaixo(estoque)) return 'border-amber-300';
  return '';
}

export function TabelaEstoque({ linhas: iniciais }: { linhas: LinhaEstoque[] }) {
  const [linhas, setLinhas] = useState(iniciais);
  const [filtro, setFiltro] = useState<'todos' | 'baixo' | 'zerado'>('todos');
  const [busca, setBusca] = useState('');
  const [salvando, setSalvando] = useState<number | null>(null);
  const [salvo, setSalvo] = useState<number | null>(null);

  async function salvar(id: number, valor: number) {
    const original = iniciais.find((l) => l.id === id)?.estoque;
    setSalvando(id);
    const { error } = await createClient().from('variacoes').update({ estoque: Math.max(0, valor) }).eq('id', id);
    setSalvando(null);
    if (error) {
      alert('Erro ao salvar: ' + error.message);
      setLinhas((ls) => ls.map((l) => (l.id === id ? { ...l, estoque: original ?? l.estoque } : l)));
      return;
    }
    setSalvo(id);
    setTimeout(() => setSalvo((s) => (s === id ? null : s)), 1500);
  }

  const visiveis = linhas.filter((l) => {
    if (filtro === 'baixo' && !estoqueBaixo(l.estoque)) return false;
    if (filtro === 'zerado' && l.estoque > 0) return false;
    return l.produto.toLowerCase().includes(busca.toLowerCase());
  });

  const contagem = {
    baixo: linhas.filter((l) => estoqueBaixo(l.estoque)).length,
    zerado: linhas.filter((l) => l.estoque === 0).length,
  };

  return (
    <>
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <input value={busca} onChange={(e) => setBusca(e.target.value)} placeholder="Buscar produto..." className="input mr-2 max-w-xs" />
        <button onClick={() => setFiltro('todos')} className={classeFiltro(filtro === 'todos')}>Todos</button>
        <button onClick={() => setFiltro('baixo')} className={classeFiltro(filtro === 'baixo')}>Estoque baixo ({contagem.baixo})</button>
        <button onClick={() => setFiltro('zerado')} className={classeFiltro(filtro === 'zerado')}>Esgotados ({contagem.zerado})</button>
      </div>
      <div className="card overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-lilas/50 text-left text-xs text-ameixa-suave">
            <tr><th className="p-3">Produto</th><th className="p-3">Tamanho</th><th className="p-3">Cor</th><th className="p-3">Quantidade</th></tr>
          </thead>
          <tbody className="divide-y divide-ameixa/5">
            {visiveis.map((l) => (
              <tr key={l.id}>
                <td className="p-3"><Link href={`/admin/produtos/${l.produto_id}`} className="hover:text-hibisco">{l.produto}</Link></td>
                <td className="p-3">{l.tamanho}</td>
                <td className="p-3 text-ameixa-suave">{l.cor}</td>
                <td className="p-3">
                  <div className="flex items-center gap-2">
                    <input type="number" min="0" value={l.estoque}
                      onChange={(e) => setLinhas((ls) => ls.map((x) => (x.id === l.id ? { ...x, estoque: Number(e.target.value) } : x)))}
                      onBlur={(e) => salvar(l.id, Number(e.target.value))}
                      className={`input w-24 ${classeQuantidade(l.estoque)}`} />
                    {salvando === l.id && <Loader2 className="h-4 w-4 animate-spin text-ameixa/40" />}
                    {salvo === l.id && <Check className="h-4 w-4 text-emerald-600" />}
                  </div>
                </td>
              </tr>
            ))}
            {visiveis.length === 0 && <tr><td colSpan={4} className="p-8 text-center text-ameixa-suave">Nada por aqui.</td></tr>}
          </tbody>
        </table>
      </div>
    </>
  );
}
