'use client';

import { createContext, useContext, useEffect, useState } from 'react';
import type { ItemCarrinho } from '@/lib/types';

type Ctx = {
  itens: ItemCarrinho[];
  adicionar: (item: ItemCarrinho) => void;
  alterarQuantidade: (variacaoId: number, quantidade: number) => void;
  remover: (variacaoId: number) => void;
  limpar: () => void;
  totalItens: number;
  subtotal: number;
};

const CarrinhoContext = createContext<Ctx | null>(null);
const CHAVE = 'lennes-carrinho';

export function CarrinhoProvider({ children }: { children: React.ReactNode }) {
  const [itens, setItens] = useState<ItemCarrinho[]>([]);
  const [carregado, setCarregado] = useState(false);

  useEffect(() => {
    try {
      const salvo = localStorage.getItem(CHAVE);
      if (salvo) setItens(JSON.parse(salvo));
    } catch {}
    setCarregado(true);
  }, []);

  useEffect(() => {
    if (!carregado) return;
    try { localStorage.setItem(CHAVE, JSON.stringify(itens)); } catch {}
  }, [itens, carregado]);

  function adicionar(novo: ItemCarrinho) {
    setItens((atual) => {
      const existe = atual.find((i) => i.variacao_id === novo.variacao_id);
      if (existe) {
        return atual.map((i) =>
          i.variacao_id === novo.variacao_id
            ? { ...i, quantidade: Math.min(i.quantidade + novo.quantidade, novo.estoque), estoque: novo.estoque }
            : i,
        );
      }
      return [...atual, novo];
    });
  }

  function alterarQuantidade(variacaoId: number, quantidade: number) {
    setItens((atual) =>
      atual.map((i) =>
        i.variacao_id === variacaoId ? { ...i, quantidade: Math.max(1, Math.min(quantidade, i.estoque)) } : i,
      ),
    );
  }

  const remover = (variacaoId: number) => setItens((a) => a.filter((i) => i.variacao_id !== variacaoId));
  const limpar = () => setItens([]);

  const totalItens = itens.reduce((s, i) => s + i.quantidade, 0);
  const subtotal = itens.reduce((s, i) => s + i.quantidade * i.preco, 0);

  return (
    <CarrinhoContext.Provider value={{ itens, adicionar, alterarQuantidade, remover, limpar, totalItens, subtotal }}>
      {children}
    </CarrinhoContext.Provider>
  );
}

export function useCarrinho() {
  const ctx = useContext(CarrinhoContext);
  if (!ctx) throw new Error('useCarrinho precisa estar dentro de CarrinhoProvider');
  return ctx;
}
