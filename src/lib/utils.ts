export const TAMANHO_UNICO = 'Único';
export const COR_UNICA = 'Única';
export const TAMANHOS_PADRAO = ['PP', 'P', 'M', 'G', 'GG', 'XG'];
export const ESTOQUE_BAIXO = 3;

export const STATUS_LABEL: Record<string, string> = {
  pendente: 'Pendente',
  confirmado: 'Confirmado',
  enviado: 'Enviado',
  entregue: 'Entregue',
  cancelado: 'Cancelado',
};

export const STATUS_COR: Record<string, string> = {
  pendente: 'bg-amber-100 text-amber-800',
  confirmado: 'bg-sky-100 text-sky-800',
  enviado: 'bg-violet-100 text-violet-800',
  entregue: 'bg-emerald-100 text-emerald-800',
  cancelado: 'bg-stone-200 text-stone-600',
};

export const FORMA_PAGAMENTO_LABEL: Record<string, string> = {
  pix: 'Pix',
  cartao: 'Cartão',
  dinheiro: 'Dinheiro',
};

export function brl(valor: number | string | null | undefined) {
  return Number(valor ?? 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

export function slugify(texto: string) {
  return texto
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

export function precoFinal(p: { preco: number; preco_promocional: number | null }) {
  return Number(p.preco_promocional ?? p.preco);
}

export function dataBR(iso: string) {
  return new Date(iso).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' });
}

export function linkWhatsApp(mensagem: string) {
  const numero = process.env.NEXT_PUBLIC_WHATSAPP ?? '';
  return `https://wa.me/${numero}?text=${encodeURIComponent(mensagem)}`;
}

// Ordena tamanhos na ordem natural (PP, P, M, G...) e números (36, 38...)
export function ordenarTamanhos(tamanhos: string[]) {
  const ordem = [TAMANHO_UNICO, ...TAMANHOS_PADRAO];
  return [...tamanhos].sort((a, b) => {
    const ia = ordem.indexOf(a), ib = ordem.indexOf(b);
    if (ia !== -1 && ib !== -1) return ia - ib;
    if (!isNaN(+a) && !isNaN(+b)) return +a - +b;
    return a.localeCompare(b);
  });
}

export function estoqueBaixo(estoque: number) {
  return estoque > 0 && estoque <= ESTOQUE_BAIXO;
}

// "M / Azul", ou só "M" quando a peça não tem cor cadastrada
export function descreverVariacao(tamanho: string, cor: string) {
  return cor !== COR_UNICA ? `${tamanho} / ${cor}` : tamanho;
}

// Classe dos botões/links de filtro em formato de pílula (loja e painel)
export function classeFiltro(ativo: boolean, extra?: string) {
  const base = extra ? `rounded-full border px-4 py-1.5 text-sm ${extra}` : 'rounded-full border px-4 py-1.5 text-sm';
  return `${base} ${ativo ? 'border-ameixa bg-ameixa text-white' : 'border-ameixa/15 hover:border-ameixa'}`;
}
