import { CAMPOS_PEDIDO } from '@/lib/consultas';
import { createClient } from '@/lib/supabase/server';
import type { Pedido } from '@/lib/types';
import { ListaPedidos } from '@/components/admin/ListaPedidos';

export default async function Pedidos() {
  const { data } = await createClient()
    .from('pedidos')
    .select(CAMPOS_PEDIDO)
    .order('created_at', { ascending: false })
    .limit(200);

  return (
    <>
      <h1 className="mb-8 text-4xl">Pedidos</h1>
      <ListaPedidos pedidos={(data as Pedido[]) ?? []} />
    </>
  );
}
