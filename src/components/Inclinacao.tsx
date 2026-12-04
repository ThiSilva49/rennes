'use client';

import { useRef } from 'react';

// Inclina o conteúdo em 3D seguindo o ponteiro, como se a peça estivesse na mão.
export function Inclinacao({ children, className = '', max = 7 }: { children: React.ReactNode; className?: string; max?: number }) {
  const ref = useRef<HTMLDivElement>(null);

  function mover(e: React.PointerEvent) {
    const el = ref.current;
    if (!el || e.pointerType !== 'mouse' || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const r = el.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    el.style.transform = `rotateY(${x * max * 2}deg) rotateX(${-y * max * 2}deg)`;
    el.style.setProperty('--brilho-x', `${(x + 0.5) * 100}%`);
    el.style.setProperty('--brilho-y', `${(y + 0.5) * 100}%`);
  }

  function sair() {
    if (ref.current) ref.current.style.transform = 'rotateY(0) rotateX(0)';
  }

  return (
    <div style={{ perspective: '1000px' }} className={className}>
      <div ref={ref} onPointerMove={mover} onPointerLeave={sair}
        className="group/inc relative h-full transition-transform duration-200 ease-out will-change-transform"
        style={{ transformStyle: 'preserve-3d' }}>
        {children}
        <div aria-hidden className="pointer-events-none absolute inset-0 rounded-[inherit] opacity-0 transition-opacity group-hover/inc:opacity-100"
          style={{ background: 'radial-gradient(circle at var(--brilho-x,50%) var(--brilho-y,50%), rgba(255,255,255,.35), transparent 55%)' }} />
      </div>
    </div>
  );
}
