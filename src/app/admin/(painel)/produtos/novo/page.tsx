import { buscarCategorias } from '@/lib/loja';
import { FormProduto } from '@/components/admin/FormProduto';

export default async function NovoProduto() {
  const categorias = await buscarCategorias();
  return (
    <>
      <h1 className="mb-8 text-4xl">Novo produto</h1>
      <FormProduto categorias={categorias} />
    </>
  );
}
