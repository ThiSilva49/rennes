import { createClient } from '@/lib/supabase/server';
import { CAMPOS_CATEGORIA, CAMPOS_PRODUTO } from '@/lib/consultas';
import type { Categoria, Produto } from '@/lib/types';

export async function buscarCategorias(): Promise<Categoria[]> {
  const supabase = createClient();
  const { data } = await supabase.from('categorias').select(CAMPOS_CATEGORIA).order('nome');
  return data ?? [];
}

export async function buscarProdutos(): Promise<Produto[]> {
  const supabase = createClient();
  const { data } = await supabase
    .from('produtos')
    .select(CAMPOS_PRODUTO)
    .eq('ativo', true)
    .order('created_at', { ascending: false });
  return (data as Produto[]) ?? [];
}

export async function buscarProduto(slug: string): Promise<Produto | null> {
  const supabase = createClient();
  const { data } = await supabase.from('produtos').select(CAMPOS_PRODUTO).eq('slug', slug).eq('ativo', true).maybeSingle();
  return data as Produto | null;
}
