'use client';

import Link from 'next/link';
import { ShoppingBag } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useCarrinho } from './CarrinhoProvider';
import { Logo } from './Logo';

export function Cabecalho() {
  const { totalItens } = useCarrinho();
  const [pulsos, setPulsos] = useState(0);

  useEffect(() => {
    const pulsar = () => setPulsos((n) => n + 1);
    window.addEventListener('sacola:adicionou', pulsar);
    return () => window.removeEventListener('sacola:adicionou', pulsar);
  }, []);
  return (
    <header className="sticky top-0 z-30 bg-nevoa/85 backdrop-blur-md">
      <div className="mx-auto flex h-[72px] max-w-7xl items-center gap-8 px-5">
        <Link href="/" aria-label="Lennes, página inicial"><Logo className="text-[40px]" /></Link>
        <nav className="flex gap-6 text-[15px] font-medium">
          <Link href="/produtos" className="hover:text-hibisco">Loja</Link>
          <Link href="/produtos?ordem=novidades" className="hidden hover:text-hibisco sm:inline">Novidades</Link>
        </nav>
        <Link href="/carrinho" data-sacola className="ml-auto flex items-center gap-2 rounded-full bg-ameixa py-2 pl-4 pr-2 text-sm font-semibold text-white hover:bg-hibisco">
          <ShoppingBag className="h-4 w-4" strokeWidth={2} />
          Sacola
          <span key={pulsos} className={`${pulsos ? 'pulsa bg-hibisco' : 'bg-white/15'} flex h-6 min-w-6 items-center justify-center rounded-full px-1.5 text-xs`}>{totalItens}</span>
        </Link>
      </div>
    </header>
  );
}
