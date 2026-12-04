'use client';

import { useEffect, useState } from 'react';

const formatoMoeda = { minimumFractionDigits: 2, maximumFractionDigits: 2 };

// Número que conta do zero até o valor ao abrir a página.
// Em valores de dinheiro, o "R$" fica menor para o número caber no card.
export function Contador({ valor, moeda = false }: { valor: number; moeda?: boolean }) {
  const [atual, setAtual] = useState(valor);

  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches || valor === 0) return;
    const inicio = performance.now();
    const duracao = 1100;
    let frame = 0;
    const tick = (agora: number) => {
      const t = Math.min((agora - inicio) / duracao, 1);
      setAtual(valor * (1 - Math.pow(1 - t, 4)));
      if (t < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [valor]);

  if (!moeda) return <>{Math.round(atual).toLocaleString('pt-BR')}</>;
  return (
    <>
      <span className="mr-1 text-[0.5em] font-bold">R$</span>
      {atual.toLocaleString('pt-BR', formatoMoeda)}
    </>
  );
}
