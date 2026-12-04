'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { Boxes, LayoutDashboard, LogOut, Package, Receipt, Tags } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { Logo } from '@/components/Logo';

const itens = [
  { href: '/admin', rotulo: 'Relatórios', icone: LayoutDashboard },
  { href: '/admin/produtos', rotulo: 'Produtos', icone: Package },
  { href: '/admin/estoque', rotulo: 'Estoque', icone: Boxes },
  { href: '/admin/pedidos', rotulo: 'Pedidos', icone: Receipt },
  { href: '/admin/categorias', rotulo: 'Categorias', icone: Tags },
];

export function MenuAdmin() {
  const path = usePathname();
  const router = useRouter();

  async function sair() {
    await createClient().auth.signOut();
    router.replace('/admin/login');
    router.refresh();
  }

  return (
    <aside className="flex w-full shrink-0 flex-col border-b border-ameixa/10 bg-white md:h-screen md:w-60 md:border-b-0 md:border-r">
      <div className="flex items-center justify-between px-5 py-5">
        <Link href="/" aria-label="Ver a loja"><Logo className="text-4xl" /></Link>
        <span className="rounded-full bg-lilas px-2.5 py-1 text-xs font-semibold">Painel</span>
      </div>
      <nav className="flex gap-1 overflow-x-auto px-3 pb-3 md:flex-col md:pb-0">
        {itens.map(({ href, rotulo, icone: Icone }) => {
          const ativo = href === '/admin' ? path === '/admin' : path.startsWith(href);
          return (
            <Link key={href} href={href}
              className={`flex items-center gap-3 whitespace-nowrap rounded-lg px-3 py-2.5 text-sm ${ativo ? 'bg-ameixa text-white' : 'text-ameixa/70 hover:bg-lilas'}`}>
              <Icone className="h-4 w-4" /> {rotulo}
            </Link>
          );
        })}
      </nav>
      <button onClick={sair} className="m-3 mt-auto hidden items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-ameixa-suave hover:bg-lilas md:flex">
        <LogOut className="h-4 w-4" /> Sair
      </button>
    </aside>
  );
}
