import { brl } from '@/lib/utils';

// Etiqueta de loja: furo + cordão + preço. Usada nos cards e na arara.
export function Etiqueta({ preco, promocional, className = 'relative' }: { preco: number; promocional?: number | null; className?: string }) {
  const promo = promocional != null && promocional < preco;
  return (
    <span className={`inline-flex flex-col items-start rounded-[10px_10px_10px_3px] bg-white py-1.5 pl-6 pr-3 shadow-peca ring-1 ring-ameixa/10 ${className}`}>
      <span aria-hidden className="absolute left-2 top-1/2 h-2 w-2 -translate-y-1/2 rounded-full bg-nevoa ring-1 ring-ameixa/25" />
      {promo && <span className="text-[11px] leading-none text-ameixa-suave line-through">{brl(preco)}</span>}
      <span className={`font-display text-xl font-extrabold leading-none ${promo ? 'text-hibisco' : ''}`}>{brl(promo ? promocional! : preco)}</span>
    </span>
  );
}
