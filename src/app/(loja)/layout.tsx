import Link from 'next/link';
import { Cabecalho } from '@/components/Cabecalho';
import { Logo } from '@/components/Logo';

export default function LojaLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col">
      <Cabecalho />
      <main className="flex-1">{children}</main>
      <footer className="mt-28 bg-ameixa text-white">
        <div className="mx-auto grid max-w-7xl gap-10 px-5 py-14 sm:grid-cols-[1.5fr_1fr_1fr]">
          <div>
            <Logo className="text-6xl" />
            <p className="mt-3 max-w-xs text-white/60">Roupas escolhidas peça por peça, com atendimento de quem conhece cada uma.</p>
          </div>
          <div className="space-y-2 text-[15px]">
            <p className="font-display text-2xl font-extrabold">Fale com a gente</p>
            <a href={`https://wa.me/${process.env.NEXT_PUBLIC_WHATSAPP ?? ''}`} className="block text-white/70 hover:text-frevo">WhatsApp</a>
            <a href="https://www.instagram.com/lojalennes/" className="block text-white/70 hover:text-frevo">Instagram</a>
          </div>
          <div className="space-y-2 text-[15px]">
            <p className="font-display text-2xl font-extrabold">Loja</p>
            <Link href="/produtos" className="block text-white/70 hover:text-frevo">Todas as peças</Link>
            <Link href="/admin" className="block text-white/40 hover:text-frevo">Entrar no painel</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
