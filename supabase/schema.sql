-- =====================================================================
-- LENNES — Schema do banco de dados (Supabase / PostgreSQL)
-- Rode este arquivo inteiro no SQL Editor do Supabase.
-- =====================================================================

-- ---------- Tabelas ----------

create table if not exists categorias (
  id          bigint generated always as identity primary key,
  nome        text not null,
  slug        text not null unique,
  created_at  timestamptz not null default now()
);

create table if not exists produtos (
  id                 bigint generated always as identity primary key,
  nome               text not null,
  slug               text not null unique,
  descricao          text,
  preco              numeric(10,2) not null check (preco >= 0),
  preco_promocional  numeric(10,2) check (preco_promocional is null or preco_promocional >= 0),
  categoria_id       bigint references categorias(id) on delete set null,
  imagens            text[] not null default '{}',
  tamanho_unico      boolean not null default false,
  ativo              boolean not null default true,
  destaque           boolean not null default false,
  created_at         timestamptz not null default now()
);

-- Cada combinação tamanho + cor tem seu próprio estoque.
-- Para produtos de tamanho único, tamanho = 'Único'.
create table if not exists variacoes (
  id          bigint generated always as identity primary key,
  produto_id  bigint not null references produtos(id) on delete cascade,
  tamanho     text not null,
  cor         text not null default 'Única',
  estoque     integer not null default 0 check (estoque >= 0),
  unique (produto_id, tamanho, cor)
);

create table if not exists pedidos (
  id                bigint generated always as identity primary key,
  cliente_nome      text not null,
  cliente_telefone  text not null,
  cliente_email     text,
  endereco          text,
  forma_entrega     text not null default 'retirada',  -- retirada | entrega
  forma_pagamento   text not null default 'pix',       -- pix | cartao | dinheiro
  observacoes       text,
  status            text not null default 'pendente'
                    check (status in ('pendente','confirmado','enviado','entregue','cancelado')),
  total             numeric(10,2) not null default 0,
  created_at        timestamptz not null default now()
);

create table if not exists itens_pedido (
  id              bigint generated always as identity primary key,
  pedido_id       bigint not null references pedidos(id) on delete cascade,
  produto_id      bigint references produtos(id) on delete set null,
  variacao_id     bigint references variacoes(id) on delete set null,
  nome_produto    text not null,
  tamanho         text not null,
  cor             text not null,
  quantidade      integer not null check (quantidade > 0),
  preco_unitario  numeric(10,2) not null
);

create index if not exists idx_produtos_categoria on produtos(categoria_id);
create index if not exists idx_variacoes_produto on variacoes(produto_id);
create index if not exists idx_itens_pedido on itens_pedido(pedido_id);
create index if not exists idx_pedidos_data on pedidos(created_at);

-- ---------- Função: criar pedido (valida e baixa estoque numa transação) ----------

create or replace function criar_pedido(p_cliente jsonb, p_itens jsonb)
returns bigint
language plpgsql
security definer
set search_path = public
as $$
declare
  v_pedido_id bigint;
  v_item      jsonb;
  v_var       record;
  v_qtd       integer;
  v_preco     numeric(10,2);
  v_total     numeric(10,2) := 0;
begin
  if jsonb_array_length(coalesce(p_itens, '[]'::jsonb)) = 0 then
    raise exception 'Carrinho vazio';
  end if;

  insert into pedidos (cliente_nome, cliente_telefone, cliente_email, endereco,
                       forma_entrega, forma_pagamento, observacoes)
  values (p_cliente->>'nome', p_cliente->>'telefone', nullif(p_cliente->>'email',''),
          nullif(p_cliente->>'endereco',''), coalesce(p_cliente->>'forma_entrega','retirada'),
          coalesce(p_cliente->>'forma_pagamento','pix'), nullif(p_cliente->>'observacoes',''))
  returning id into v_pedido_id;

  for v_item in select * from jsonb_array_elements(p_itens) loop
    v_qtd := (v_item->>'quantidade')::int;

    select v.id, v.tamanho, v.cor, v.estoque, p.id as produto_id, p.nome,
           coalesce(p.preco_promocional, p.preco) as preco
      into v_var
      from variacoes v join produtos p on p.id = v.produto_id
     where v.id = (v_item->>'variacao_id')::bigint and p.ativo
     for update of v;

    if not found then
      raise exception 'Produto indisponível';
    end if;
    if v_var.estoque < v_qtd then
      raise exception 'Estoque insuficiente para % (% / %). Disponível: %',
        v_var.nome, v_var.tamanho, v_var.cor, v_var.estoque;
    end if;

    v_preco := v_var.preco;   -- preço sempre vem do banco, nunca do navegador

    update variacoes set estoque = estoque - v_qtd where id = v_var.id;

    insert into itens_pedido (pedido_id, produto_id, variacao_id, nome_produto,
                              tamanho, cor, quantidade, preco_unitario)
    values (v_pedido_id, v_var.produto_id, v_var.id, v_var.nome,
            v_var.tamanho, v_var.cor, v_qtd, v_preco);

    v_total := v_total + v_preco * v_qtd;
  end loop;

  update pedidos set total = v_total where id = v_pedido_id;
  return v_pedido_id;
end;
$$;

grant execute on function criar_pedido(jsonb, jsonb) to anon, authenticated;

-- ---------- Função: atualizar status (cancelar devolve o estoque) ----------

create or replace function atualizar_status_pedido(p_pedido_id bigint, p_status text)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_atual text;
begin
  if auth.role() <> 'authenticated' then
    raise exception 'Não autorizado';
  end if;

  select status into v_atual from pedidos where id = p_pedido_id for update;

  if p_status = 'cancelado' and v_atual <> 'cancelado' then
    update variacoes v set estoque = v.estoque + i.quantidade
      from itens_pedido i where i.pedido_id = p_pedido_id and i.variacao_id = v.id;
  elsif v_atual = 'cancelado' and p_status <> 'cancelado' then
    raise exception 'Pedido cancelado não pode ser reaberto';
  end if;

  update pedidos set status = p_status where id = p_pedido_id;
end;
$$;

grant execute on function atualizar_status_pedido(bigint, text) to authenticated;

-- ---------- Função: relatório de vendas ----------

create or replace function relatorio_vendas(p_dias integer default 30)
returns jsonb
language sql
security definer
set search_path = public
as $$
  with periodo as (
    select * from pedidos
     where status <> 'cancelado'
       and created_at >= current_date - (p_dias - 1)
  ),
  itens as (
    select i.*, p.categoria_id from itens_pedido i
      join periodo pe on pe.id = i.pedido_id
      left join produtos p on p.id = i.produto_id
  )
  select jsonb_build_object(
    'faturamento',  coalesce((select sum(total) from periodo), 0),
    'pedidos',      (select count(*) from periodo),
    'pecas',        coalesce((select sum(quantidade) from itens), 0),
    'ticket_medio', coalesce((select round(avg(total), 2) from periodo), 0),
    'por_dia', (
      select coalesce(jsonb_agg(jsonb_build_object('dia', to_char(d, 'DD/MM'), 'total', coalesce(t, 0)) order by d), '[]')
        from generate_series(current_date - (p_dias - 1), current_date, interval '1 day') d
        left join (select created_at::date dia, sum(total) t from periodo group by 1) x on x.dia = d::date
    ),
    'mais_vendidos', (
      select coalesce(jsonb_agg(r), '[]') from (
        select nome_produto as nome, sum(quantidade) as quantidade, sum(quantidade * preco_unitario) as total
          from itens group by nome_produto order by 2 desc limit 5
      ) r
    ),
    'por_categoria', (
      select coalesce(jsonb_agg(r), '[]') from (
        select coalesce(c.nome, 'Sem categoria') as nome, sum(i.quantidade * i.preco_unitario) as total
          from itens i left join categorias c on c.id = i.categoria_id
         group by 1 order by 2 desc
      ) r
    )
  )
  where auth.role() = 'authenticated';
$$;

grant execute on function relatorio_vendas(integer) to authenticated;

-- ---------- Segurança (RLS) ----------
-- Visitantes: só leem o catálogo. Pedidos só entram pela função criar_pedido.
-- Usuários logados (a dona da loja): acesso total.

alter table categorias   enable row level security;
alter table produtos     enable row level security;
alter table variacoes    enable row level security;
alter table pedidos      enable row level security;
alter table itens_pedido enable row level security;

drop policy if exists "publico le categorias" on categorias;
create policy "publico le categorias" on categorias for select using (true);
drop policy if exists "publico le produtos ativos" on produtos;
create policy "publico le produtos ativos" on produtos for select using (ativo or auth.role() = 'authenticated');
drop policy if exists "publico le variacoes" on variacoes;
create policy "publico le variacoes" on variacoes for select using (true);

drop policy if exists "admin categorias" on categorias;
create policy "admin categorias" on categorias for all to authenticated using (true) with check (true);
drop policy if exists "admin produtos" on produtos;
create policy "admin produtos" on produtos for all to authenticated using (true) with check (true);
drop policy if exists "admin variacoes" on variacoes;
create policy "admin variacoes" on variacoes for all to authenticated using (true) with check (true);
drop policy if exists "admin pedidos" on pedidos;
create policy "admin pedidos" on pedidos for all to authenticated using (true) with check (true);
drop policy if exists "admin itens" on itens_pedido;
create policy "admin itens" on itens_pedido for all to authenticated using (true) with check (true);

-- ---------- Storage: bucket de fotos dos produtos ----------

insert into storage.buckets (id, name, public)
values ('produtos', 'produtos', true)
on conflict (id) do nothing;

drop policy if exists "fotos publicas" on storage.objects;
create policy "fotos publicas" on storage.objects for select using (bucket_id = 'produtos');
drop policy if exists "admin envia fotos" on storage.objects;
create policy "admin envia fotos" on storage.objects for insert to authenticated with check (bucket_id = 'produtos');
drop policy if exists "admin apaga fotos" on storage.objects;
create policy "admin apaga fotos" on storage.objects for delete to authenticated using (bucket_id = 'produtos');
