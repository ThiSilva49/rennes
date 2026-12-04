'use client';

import { useEffect, useRef, useState } from 'react';

// Anima os filhos (como roupa sendo pendurada) quando entram na tela.
// No servidor tudo aparece normal; só esconde o que ainda está abaixo da dobra.
export function Revelar({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [estado, setEstado] = useState<'inicial' | 'espera' | 'visivel'>('inicial');

  useEffect(() => {
    const el = ref.current;
    if (!el || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const obs = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) { setEstado('visivel'); obs.disconnect(); }
        else setEstado((s) => (s === 'inicial' ? 'espera' : s));
      },
      { rootMargin: '0px 0px -10% 0px' },
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  return <div ref={ref} data-estado={estado} className={`revelar ${className}`}>{children}</div>;
}
