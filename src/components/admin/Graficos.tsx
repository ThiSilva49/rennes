'use client';

import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { brl } from '@/lib/utils';

const COR = '#D9366F';
const EIXO = { fontSize: 11, fill: '#6E5A74' };

type PropsDica = {
  active?: boolean;
  payload?: { value: number; payload: { nome?: string } }[];
  label?: string;
  formatar: (valor: number) => string;
};

function Dica({ active, payload, label, formatar }: PropsDica) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-lg border border-ameixa/10 bg-white px-3 py-2 text-xs shadow-sm">
      <p className="text-ameixa-suave">{label ?? payload[0].payload.nome}</p>
      <p className="font-medium text-ameixa">{formatar(payload[0].value)}</p>
    </div>
  );
}

export function GraficoDiario({ dados }: { dados: { dia: string; total: number }[] }) {
  return (
    <div className="h-64">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={dados.map((d) => ({ ...d, total: Number(d.total) }))} margin={{ left: 0, right: 8, top: 8 }}>
          <CartesianGrid vertical={false} stroke="#2A163014" />
          <XAxis dataKey="dia" tick={EIXO} tickLine={false} axisLine={false} interval="preserveStartEnd" minTickGap={16} />
          <YAxis tick={EIXO} tickLine={false} axisLine={false} width={70} tickFormatter={(v) => brl(v).replace(',00', '')} />
          <Tooltip cursor={{ fill: '#2A16300a' }} content={<Dica formatar={brl} />} />
          <Bar dataKey="total" fill={COR} radius={[4, 4, 0, 0]} maxBarSize={28} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

export function GraficoBarras({ dados, moeda, unidade }: { dados: { nome: string; valor: number }[]; moeda?: boolean; unidade?: string }) {
  const formatar = (v: number) => (moeda ? brl(v) : `${v} ${unidade ?? ''}`);
  return (
    <div style={{ height: Math.max(160, dados.length * 44) }}>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={dados} layout="vertical" margin={{ left: 0, right: 16 }}>
          <XAxis type="number" hide />
          <YAxis type="category" dataKey="nome" tick={EIXO} tickLine={false} axisLine={false} width={130} />
          <Tooltip cursor={{ fill: '#2A16300a' }} content={<Dica formatar={formatar} />} />
          <Bar dataKey="valor" fill={COR} radius={[0, 4, 4, 0]} maxBarSize={22} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
