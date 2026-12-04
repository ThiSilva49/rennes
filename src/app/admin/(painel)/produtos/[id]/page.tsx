import { notFound } from 'next/navigation';
import { CAMPOS_PRODUTO_ADMIN } from '@/lib/consultas';
import { buscarCategorias } from '@/lib/loja';
import { createClient } from '@/lib/supabase/server';
import type { Produto } from '@/lib/types';
import { FormProduto } from '@/components/admin/FormProduto';

export default async function EditarProduto({ params }: { params: { id: string } }) {
  const [{ data: produto }, categorias] = await Promise.all([
    createClient().from('produtos').select(CAMPOS_PRODUTO_ADMIN).eq('id', params.id).maybeSingle(),
    buscarCategorias(),
  ]);
  if (!produto) notFound();

  return (
    <>
      <h1 className="mb-8 text-4xl">Editar produto</h1>
      <FormProduto produto={produto as Produto} categorias={categorias} />
    </>
  );
}
