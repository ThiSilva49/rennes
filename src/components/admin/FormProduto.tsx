'use client';

import { useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Loader2, Plus, Star, Trash2, Upload, X } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import type { Categoria, Produto } from '@/lib/types';
import { COR_UNICA as COR_PADRAO, ordenarTamanhos, slugify, TAMANHO_UNICO, TAMANHOS_PADRAO } from '@/lib/utils';

const chave = (tamanho: string, cor: string) => `${tamanho}|${cor}`;

export function FormProduto({ produto, categorias }: { produto?: Produto; categorias: Categoria[] }) {
  const router = useRouter();
  const supabase = createClient();
  const inputFotos = useRef<HTMLInputElement>(null);
  const variacoesIniciais = produto?.variacoes ?? [];

  // Dados básicos
  const [nome, setNome] = useState(produto?.nome ?? '');
  const [descricao, setDescricao] = useState(produto?.descricao ?? '');
  const [preco, setPreco] = useState(produto?.preco?.toString() ?? '');
  const [precoPromo, setPrecoPromo] = useState(produto?.preco_promocional?.toString() ?? '');
  const [categoriaId, setCategoriaId] = useState(produto?.categoria_id?.toString() ?? '');
  const [ativo, setAtivo] = useState(produto?.ativo ?? true);
  const [destaque, setDestaque] = useState(produto?.destaque ?? false);

  // Fotos
  const [imagens, setImagens] = useState<string[]>(produto?.imagens ?? []);
  const [enviandoFotos, setEnviandoFotos] = useState(false);

  // Tamanhos, cores e estoque
  const [tamanhoUnico, setTamanhoUnico] = useState(produto?.tamanho_unico ?? false);
  const [tamanhos, setTamanhos] = useState<string[]>(() => {
    const t = Array.from(new Set(variacoesIniciais.map((v) => v.tamanho))).filter((t) => t !== TAMANHO_UNICO);
    return t.length ? ordenarTamanhos(t) : ['P', 'M', 'G'];
  });
  const [cores, setCores] = useState<string[]>(() => {
    const c = Array.from(new Set(variacoesIniciais.map((v) => v.cor)));
    return c.length ? c : [COR_PADRAO];
  });
  const [estoque, setEstoque] = useState<Record<string, number>>(() =>
    Object.fromEntries(variacoesIniciais.map((v) => [chave(v.tamanho, v.cor), v.estoque])),
  );
  const [novoTamanho, setNovoTamanho] = useState('');
  const [novaCor, setNovaCor] = useState('');

  const [salvando, setSalvando] = useState(false);
  const [erro, setErro] = useState('');

  const tamanhosAtivos = tamanhoUnico ? [TAMANHO_UNICO] : tamanhos;
  const rotuloSalvar = produto ? 'Salvar alterações' : 'Cadastrar produto';
  const opcoesTamanho = ordenarTamanhos(Array.from(new Set([...TAMANHOS_PADRAO, ...tamanhos])));

  // ---------- Fotos ----------
  async function enviarFotos(arquivos: FileList | null) {
    if (!arquivos?.length) return;
    setEnviandoFotos(true);
    setErro('');
    const novas: string[] = [];
    for (const arquivo of Array.from(arquivos)) {
      const ext = arquivo.name.split('.').pop()?.toLowerCase() ?? 'jpg';
      const caminho = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
      const { error } = await supabase.storage.from('produtos').upload(caminho, arquivo, { cacheControl: '31536000' });
      if (error) {
        setErro(`Erro ao enviar ${arquivo.name}: ${error.message}`);
        continue;
      }
      novas.push(supabase.storage.from('produtos').getPublicUrl(caminho).data.publicUrl);
    }
    setImagens((atual) => [...atual, ...novas]);
    setEnviandoFotos(false);
    if (inputFotos.current) inputFotos.current.value = '';
  }

  function tornarCapa(i: number) {
    setImagens((atual) => [atual[i], ...atual.filter((_, j) => j !== i)]);
  }

  // ---------- Tamanhos / cores ----------
  function alternarTamanho(t: string) {
    setTamanhos((atual) => (atual.includes(t) ? atual.filter((x) => x !== t) : ordenarTamanhos([...atual, t])));
  }

  function adicionarTamanho() {
    const t = novoTamanho.trim().toUpperCase();
    if (t && !tamanhos.includes(t)) setTamanhos((a) => ordenarTamanhos([...a, t]));
    setNovoTamanho('');
  }

  function adicionarCor() {
    const c = novaCor.trim();
    if (!c) return;
    setCores((atual) => {
      const sem = atual.filter((x) => x !== COR_PADRAO);
      return sem.includes(c) ? sem : [...sem, c];
    });
    setNovaCor('');
  }

  function removerCor(c: string) {
    setCores((atual) => {
      const resto = atual.filter((x) => x !== c);
      return resto.length ? resto : [COR_PADRAO];
    });
  }

  // ---------- Salvar ----------
  async function salvar(e: React.FormEvent) {
    e.preventDefault();
    setErro('');
    if (!tamanhosAtivos.length) return setErro('Escolha pelo menos um tamanho ou marque "Tamanho único".');
    if (precoPromo && Number(precoPromo) >= Number(preco)) return setErro('O preço promocional deve ser menor que o preço normal.');
    setSalvando(true);

    try {
      // Gera slug único a partir do nome
      let slug = produto?.slug ?? slugify(nome);
      if (!produto) {
        const { data: existe } = await supabase.from('produtos').select('id').eq('slug', slug).maybeSingle();
        if (existe) slug = `${slug}-${Date.now().toString(36).slice(-4)}`;
      }

      const dados = {
        nome: nome.trim(),
        slug,
        descricao: descricao.trim() || null,
        preco: Number(preco),
        preco_promocional: precoPromo ? Number(precoPromo) : null,
        categoria_id: categoriaId ? Number(categoriaId) : null,
        imagens,
        tamanho_unico: tamanhoUnico,
        ativo,
        destaque,
      };

      let produtoId = produto?.id;
      if (produtoId) {
        const { error } = await supabase.from('produtos').update(dados).eq('id', produtoId);
        if (error) throw error;
      } else {
        const { data, error } = await supabase.from('produtos').insert(dados).select('id').single();
        if (error) throw error;
        produtoId = data.id;
      }

      // Sincroniza variações: cria/atualiza as combinações atuais e apaga as que saíram
      const desejadas = tamanhosAtivos.flatMap((t) =>
        cores.map((c) => ({ produto_id: produtoId!, tamanho: t, cor: c, estoque: Math.max(0, estoque[chave(t, c)] ?? 0) })),
      );
      const { error: erroVar } = await supabase.from('variacoes').upsert(desejadas, { onConflict: 'produto_id,tamanho,cor' });
      if (erroVar) throw erroVar;

      const manter = new Set(desejadas.map((d) => chave(d.tamanho, d.cor)));
      const remover = variacoesIniciais.filter((v) => !manter.has(chave(v.tamanho, v.cor))).map((v) => v.id);
      if (remover.length) await supabase.from('variacoes').delete().in('id', remover);

      router.push('/admin/produtos');
      router.refresh();
    } catch (err) {
      setErro(err instanceof Error ? err.message : 'Erro ao salvar.');
      setSalvando(false);
    }
  }

  async function excluir() {
    if (!produto || !confirm(`Excluir "${produto.nome}"? Essa ação não pode ser desfeita.`)) return;
    const { error } = await supabase.from('produtos').delete().eq('id', produto.id);
    if (error) return setErro(error.message);
    router.push('/admin/produtos');
    router.refresh();
  }

  return (
    <form onSubmit={salvar} className="grid gap-6 lg:grid-cols-[1fr_320px]">
      <div className="space-y-6">
        {/* Informações */}
        <section className="card space-y-4 p-6">
          <h2 className="text-2xl">Informações</h2>
          <div>
            <label className="label">Nome da peça *</label>
            <input required value={nome} onChange={(e) => setNome(e.target.value)} className="input" placeholder="Ex: Vestido Midi Linho" />
          </div>
          <div>
            <label className="label">Descrição</label>
            <textarea rows={5} value={descricao} onChange={(e) => setDescricao(e.target.value)} className="input"
              placeholder="Tecido, caimento, medidas, como usar..." />
          </div>
          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label className="label">Preço (R$) *</label>
              <input required type="number" min="0" step="0.01" value={preco} onChange={(e) => setPreco(e.target.value)} className="input" placeholder="0,00" />
            </div>
            <div>
              <label className="label">Preço promocional</label>
              <input type="number" min="0" step="0.01" value={precoPromo} onChange={(e) => setPrecoPromo(e.target.value)} className="input" placeholder="Opcional" />
            </div>
            <div>
              <label className="label">Categoria</label>
              <select value={categoriaId} onChange={(e) => setCategoriaId(e.target.value)} className="input">
                <option value="">Sem categoria</option>
                {categorias.map((c) => <option key={c.id} value={c.id}>{c.nome}</option>)}
              </select>
            </div>
          </div>
        </section>

        {/* Fotos */}
        <section className="card space-y-4 p-6">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl">Fotos</h2>
            <span className="text-xs text-ameixa-suave">A primeira foto é a capa</span>
          </div>
          <div className="grid grid-cols-3 gap-3 sm:grid-cols-5">
            {imagens.map((url, i) => (
              <div key={url} className="group relative aspect-[3/4] overflow-hidden rounded-lg border border-ameixa/10">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={url} alt="" className="h-full w-full object-cover" />
                {i === 0 && <span className="absolute left-1.5 top-1.5 rounded bg-ameixa/80 px-1.5 py-0.5 text-[10px] text-white">Capa</span>}
                <div className="absolute inset-x-0 bottom-0 flex justify-between bg-gradient-to-t from-black/60 p-1.5 opacity-0 transition group-hover:opacity-100">
                  {i !== 0 ? (
                    <button type="button" onClick={() => tornarCapa(i)} title="Usar como capa" className="rounded bg-white/90 p-1"><Star className="h-3.5 w-3.5" /></button>
                  ) : <span />}
                  <button type="button" onClick={() => setImagens((a) => a.filter((_, j) => j !== i))} title="Remover" className="rounded bg-white/90 p-1 text-red-600">
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))}
            <button type="button" onClick={() => inputFotos.current?.click()} disabled={enviandoFotos}
              className="flex aspect-[3/4] flex-col items-center justify-center gap-2 rounded-lg border-2 border-dashed border-ameixa/20 text-xs text-ameixa-suave hover:border-hibisco hover:text-hibisco">
              {enviandoFotos ? <Loader2 className="h-5 w-5 animate-spin" /> : <Upload className="h-5 w-5" />}
              {enviandoFotos ? 'Enviando...' : 'Adicionar fotos'}
            </button>
          </div>
          <input ref={inputFotos} type="file" accept="image/*" multiple hidden onChange={(e) => enviarFotos(e.target.files)} />
        </section>

        {/* Tamanhos, cores e estoque */}
        <section className="card space-y-5 p-6">
          <h2 className="text-2xl">Tamanhos e estoque</h2>

          <label className="flex cursor-pointer items-center gap-3 rounded-lg border border-ameixa/10 bg-nevoa p-4">
            <input type="checkbox" checked={tamanhoUnico} onChange={(e) => setTamanhoUnico(e.target.checked)} className="h-4 w-4 accent-hibisco" />
            <span>
              <span className="block text-sm font-medium">Tamanho único</span>
              <span className="text-xs text-ameixa-suave">A cliente não precisa escolher tamanho (ex: bolsas, peças com elastano, free size)</span>
            </span>
          </label>

          {!tamanhoUnico && (
            <div>
              <p className="label">Tamanhos disponíveis</p>
              <div className="flex flex-wrap items-center gap-2">
                {opcoesTamanho.map((t) => (
                  <button key={t} type="button" onClick={() => alternarTamanho(t)}
                    className={`h-10 min-w-10 rounded-lg border px-3 text-sm ${tamanhos.includes(t) ? 'border-ameixa bg-ameixa text-white' : 'border-ameixa/20 text-ameixa-suave hover:border-ameixa'}`}>
                    {t}
                  </button>
                ))}
                <div className="flex gap-1">
                  <input value={novoTamanho} onChange={(e) => setNovoTamanho(e.target.value)} placeholder="Outro (ex: 38)"
                    onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); adicionarTamanho(); } }}
                    className="input h-10 w-32 py-0" />
                  <button type="button" onClick={adicionarTamanho} className="rounded-lg border border-ameixa/20 px-2.5 hover:border-ameixa"><Plus className="h-4 w-4" /></button>
                </div>
              </div>
            </div>
          )}

          <div>
            <p className="label">Cores</p>
            <div className="flex flex-wrap items-center gap-2">
              {cores.map((c) => (
                <span key={c} className="flex items-center gap-1.5 rounded-full border border-ameixa/15 bg-white py-1.5 pl-3 pr-2 text-sm">
                  {c}
                  {!(c === COR_PADRAO && cores.length === 1) && (
                    <button type="button" onClick={() => removerCor(c)} className="text-ameixa/40 hover:text-red-600"><X className="h-3.5 w-3.5" /></button>
                  )}
                </span>
              ))}
              <div className="flex gap-1">
                <input value={novaCor} onChange={(e) => setNovaCor(e.target.value)} placeholder="Nova cor"
                  onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); adicionarCor(); } }}
                  className="input h-10 w-36 py-0" />
                <button type="button" onClick={adicionarCor} className="rounded-lg border border-ameixa/20 px-2.5 hover:border-ameixa"><Plus className="h-4 w-4" /></button>
              </div>
            </div>
            {cores.length === 1 && cores[0] === COR_PADRAO && (
              <p className="mt-1.5 text-xs text-ameixa-suave">Sem cores cadastradas: a peça aparece sem opção de cor.</p>
            )}
          </div>

          <div className="overflow-x-auto">
            <p className="label">Quantidade em estoque</p>
            <table className="text-sm">
              <thead>
                <tr>
                  <th className="p-2 text-left text-xs font-normal text-ameixa-suave">Cor \ Tamanho</th>
                  {tamanhosAtivos.map((t) => <th key={t} className="p-2 text-center font-medium">{t}</th>)}
                </tr>
              </thead>
              <tbody>
                {cores.map((c) => (
                  <tr key={c}>
                    <td className="whitespace-nowrap p-2 pr-4">{c}</td>
                    {tamanhosAtivos.map((t) => (
                      <td key={t} className="p-1">
                        <input type="number" min="0" value={estoque[chave(t, c)] ?? 0}
                          onChange={(e) => setEstoque((s) => ({ ...s, [chave(t, c)]: Number(e.target.value) }))}
                          className="input w-20 text-center" />
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>

      {/* Lateral */}
      <aside className="space-y-4 lg:sticky lg:top-6 lg:h-fit">
        <section className="card space-y-3 p-6">
          <label className="flex items-center justify-between text-sm">
            Visível no site
            <input type="checkbox" checked={ativo} onChange={(e) => setAtivo(e.target.checked)} className="h-4 w-4 accent-hibisco" />
          </label>
          <label className="flex items-center justify-between text-sm">
            Destaque na página inicial
            <input type="checkbox" checked={destaque} onChange={(e) => setDestaque(e.target.checked)} className="h-4 w-4 accent-hibisco" />
          </label>
        </section>
        {erro && <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{erro}</p>}
        <button disabled={salvando || enviandoFotos} className="btn-primario w-full">
          {salvando ? 'Salvando...' : rotuloSalvar}
        </button>
        <button type="button" onClick={() => router.back()} className="btn-secundario w-full">Cancelar</button>
        {produto && (
          <button type="button" onClick={excluir} className="w-full py-2 text-sm text-red-600 hover:underline">Excluir produto</button>
        )}
      </aside>
    </form>
  );
}
