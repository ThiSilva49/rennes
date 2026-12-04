'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Trash2 } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import type { Categoria } from '@/lib/types';
import { slugify } from '@/lib/utils';

export function GerenciarCategorias({ categorias, contagem }: { categorias: Categoria[]; contagem: Record<number, number> }) {
  const router = useRouter();
  const [nome, setNome] = useState('');
  const [erro, setErro] = useState('');

  async function adicionar(e: React.FormEvent) {
    e.preventDefault();
    if (!nome.trim()) return;
    const { error } = await createClient().from('categorias').insert({ nome: nome.trim(), slug: slugify(nome) });
    if (error) return setErro(error.code === '23505' ? 'Essa categoria já existe.' : error.message);
    setNome('');
    setErro('');
    router.refresh();
  }

  async function excluir(c: Categoria) {
    if (!confirm(`Excluir a categoria "${c.nome}"? Os produtos dela ficam sem categoria.`)) return;
    await createClient().from('categorias').delete().eq('id', c.id);
    router.refresh();
  }

  return (
    <div className="max-w-xl space-y-4">
      <form onSubmit={adicionar} className="flex gap-2">
        <input value={nome} onChange={(e) => setNome(e.target.value)} placeholder="Nova categoria (ex: Moda praia)" className="input" />
        <button className="btn-primario shrink-0 py-2">Adicionar</button>
      </form>
      {erro && <p className="text-sm text-red-600">{erro}</p>}
      <ul className="card divide-y divide-ameixa/5">
        {categorias.map((c) => (
          <li key={c.id} className="flex items-center justify-between p-4 text-sm">
            <span>{c.nome} <span className="ml-2 text-ameixa-suave">{contagem[c.id] ?? 0} produtos</span></span>
            <button onClick={() => excluir(c)} className="text-ameixa/40 hover:text-red-600"><Trash2 className="h-4 w-4" /></button>
          </li>
        ))}
        {categorias.length === 0 && <li className="p-6 text-center text-ameixa-suave">Nenhuma categoria.</li>}
      </ul>
    </div>
  );
}
