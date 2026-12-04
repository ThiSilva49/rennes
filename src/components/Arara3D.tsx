'use client';

import { useEffect, useRef } from 'react';
import Link from 'next/link';
import type { Produto } from '@/lib/types';
import { ImagemProduto } from './ImagemProduto';
import { Etiqueta } from './Etiqueta';

// Arara giratória em CSS 3D: as peças ficam penduradas num círculo e
// giram devagar. Dá pra arrastar com o mouse ou o dedo.
export function Arara3D({ produtos }: { produtos: Produto[] }) {
  const pecas = produtos.slice(0, 6);
  const giro = useRef<HTMLDivElement>(null);
  const cards = useRef<(HTMLDivElement | null)[]>([]);
  const estado = useRef({ angulo: 0, vel: 0.06, arrastando: false, ultimoX: 0, moveu: 0, pausado: false });

  const passo = 360 / Math.max(pecas.length, 1);
  const raio = Math.round(150 / Math.tan(Math.PI / Math.max(pecas.length, 3)));

  useEffect(() => {
    const reduzir = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let frame = 0;
    const tick = () => {
      const s = estado.current;
      if (!s.arrastando) {
        const alvo = reduzir || s.pausado ? 0 : 0.06;
        s.vel += (alvo - s.vel) * 0.05;     // inércia depois de soltar
        s.angulo += s.vel;
      }
      if (giro.current) giro.current.style.transform = `translateZ(${-raio}px) rotateY(${s.angulo}deg)`;
      cards.current.forEach((el, i) => {
        if (!el) return;
        const rel = (((i * passo + s.angulo) % 360) + 360) % 360;
        const frente = Math.cos((rel * Math.PI) / 180);     // 1 = de frente, -1 = atrás
        el.style.filter = `brightness(${0.55 + 0.45 * Math.max(frente, 0)}) saturate(${0.6 + 0.4 * Math.max(frente, 0)})`;
        el.style.zIndex = String(Math.round(frente * 100));
        el.style.pointerEvents = frente > 0.5 ? 'auto' : 'none';
      });
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [passo, raio]);

  function down(e: React.PointerEvent) {
    const s = estado.current;
    s.arrastando = true; s.ultimoX = e.clientX; s.moveu = 0;
  }
  function move(e: React.PointerEvent) {
    const s = estado.current;
    if (!s.arrastando) return;
    const dx = e.clientX - s.ultimoX;
    s.ultimoX = e.clientX; s.moveu += Math.abs(dx);
    s.angulo += dx * 0.35; s.vel = dx * 0.35;
  }
  function up() { estado.current.arrastando = false; }

  if (pecas.length === 0) return null;

  return (
    <div
      className="relative h-[500px] cursor-grab touch-pan-y select-none active:cursor-grabbing sm:h-[540px]"
      style={{ perspective: '1200px' }}
      onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerLeave={up} onPointerCancel={up}
      onMouseEnter={() => (estado.current.pausado = true)} onMouseLeave={() => (estado.current.pausado = false)}
      aria-label="Arara com peças em destaque"
    >
      {/* barra da arara */}
      <div aria-hidden className="absolute inset-x-[6%] top-9 h-2 rounded-full bg-gradient-to-b from-[#cfc6d8] via-[#9c8fa6] to-[#6E5A74] shadow-[0_6px_12px_-4px_rgba(42,22,48,.5)]" />
      <div aria-hidden className="absolute left-[6%] top-9 h-[calc(100%-2.25rem)] w-1.5 rounded-full bg-gradient-to-r from-[#9c8fa6] to-[#6E5A74]" />
      <div aria-hidden className="absolute right-[6%] top-9 h-[calc(100%-2.25rem)] w-1.5 rounded-full bg-gradient-to-r from-[#9c8fa6] to-[#6E5A74]" />

      <div className="absolute left-1/2 top-10 h-[440px] w-[250px] -ml-[125px]" style={{ transformStyle: 'preserve-3d' }}>
        <div ref={giro} className="relative h-full w-full" style={{ transformStyle: 'preserve-3d' }}>
          {pecas.map((p, i) => (
            <div
              key={p.id}
              ref={(el) => { cards.current[i] = el; }}
              className="absolute inset-0"
              style={{ transform: `rotateY(${i * passo}deg) translateZ(${raio}px)`, backfaceVisibility: 'hidden', WebkitBackfaceVisibility: 'hidden' }}
            >
              <Link
                href={`/produto/${p.slug}`}
                draggable={false}
                onClick={(e) => estado.current.moveu > 6 && e.preventDefault()}
                style={{ '--i': i } as React.CSSProperties}
                className="balanca block"
              >
                {/* cabide */}
                <svg aria-hidden viewBox="0 0 120 40" className="mx-auto -mb-1 h-9 w-[120px] text-ameixa-suave">
                  <path d="M60 2c-5 0-8 3-8 7 0 3 2 5 5 6l3 1v6L6 36c-3 1-2 4 1 4h106c3 0 4-3 1-4L60 22" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
                <div className="relative h-[320px] overflow-hidden rounded-[18px] bg-white shadow-peca">
                  <ImagemProduto src={p.imagens[0]} alt={p.nome} />
                </div>
                <div className="mt-3 flex items-start justify-between gap-2">
                  <span className="pt-1 text-sm font-semibold leading-tight">{p.nome}</span>
                  <Etiqueta preco={p.preco} promocional={p.preco_promocional} className="relative shrink-0 rotate-[-4deg]" />
                </div>
              </Link>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
