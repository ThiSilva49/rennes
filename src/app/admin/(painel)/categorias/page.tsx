import { buscarCategorias } from '@/lib/loja';
import { createClient } from '@/lib/supabase/server';
import { GerenciarCategorias } from '@/components/admin/GerenciarCategorias';

export default async function Categorias() {
  const [categorias, { data: produtos }] = await Promise.all([
    buscarCategorias(),
    createClient().from('produtos').select('categoria_id'),
  ]);

  const contagem: Record<number, number> = {};
  for (const { categoria_id } of (produtos ?? []) as { categoria_id: number | null }[]) {
    if (categoria_id) contagem[categoria_id] = (contagem[categoria_id] ?? 0) + 1;
  }

  return (
    <>
      <h1 className="mb-8 text-4xl">Categorias</h1>
      <GerenciarCategorias categorias={categorias} contagem={contagem} />
    </>
  );
}
