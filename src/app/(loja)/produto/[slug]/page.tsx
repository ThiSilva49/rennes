import Link from 'next/link';
import { notFound } from 'next/navigation';
import { buscarProduto } from '@/lib/loja';
import { CompraProduto } from './CompraProduto';

export const dynamic = 'force-dynamic';

export default async function PaginaProduto({ params }: { params: { slug: string } }) {
  const produto = await buscarProduto(params.slug);
  if (!produto) notFound();

  return (
    <div className="mx-auto max-w-7xl px-5 py-10">
      <nav className="mb-6 text-xs text-ameixa-suave">
        <Link href="/produtos" className="hover:text-hibisco">Loja</Link>
        {produto.categorias && (
          <> / <Link href={`/produtos?categoria=${produto.categorias.slug}`} className="hover:text-hibisco">{produto.categorias.nome}</Link></>
        )}
        {' / '}<span>{produto.nome}</span>
      </nav>
      <CompraProduto produto={produto} />
    </div>
  );
}
