-- Dados de exemplo (opcional). Rode depois do schema.sql.
-- As fotos podem ser adicionadas depois pelo painel admin.

insert into categorias (nome, slug) values
  ('Vestidos', 'vestidos'),
  ('Blusas', 'blusas'),
  ('Calças', 'calcas'),
  ('Saias e Shorts', 'saias-e-shorts'),
  ('Acessórios', 'acessorios')
on conflict (slug) do nothing;

with novos as (
  insert into produtos (nome, slug, descricao, preco, preco_promocional, categoria_id, tamanho_unico, destaque)
  values
    ('Vestido Midi Linho', 'vestido-midi-linho', 'Vestido midi em linho com alças finas e fenda lateral. Leve e fresco para o dia a dia.', 189.90, 159.90, (select id from categorias where slug='vestidos'), false, true),
    ('Vestido Canelado Longo', 'vestido-canelado-longo', 'Malha canelada que veste bem todos os corpos. Comprimento longo.', 149.90, null, (select id from categorias where slug='vestidos'), true, true),
    ('Blusa Ciganinha', 'blusa-ciganinha', 'Blusa ciganinha com elástico no decote e manga bufante.', 79.90, null, (select id from categorias where slug='blusas'), false, true),
    ('Cropped Tricô', 'cropped-trico', 'Cropped de tricô leve, ótimo para compor com calças de cintura alta.', 69.90, 59.90, (select id from categorias where slug='blusas'), true, false),
    ('Calça Alfaiataria', 'calca-alfaiataria', 'Calça pantalona de alfaiataria com cintura alta e pregas.', 169.90, null, (select id from categorias where slug='calcas'), false, true),
    ('Calça Jeans Wide Leg', 'calca-jeans-wide-leg', 'Jeans wide leg com lavagem clara.', 179.90, null, (select id from categorias where slug='calcas'), false, false),
    ('Short Linho', 'short-linho', 'Short de linho com amarração na cintura.', 89.90, null, (select id from categorias where slug='saias-e-shorts'), false, false),
    ('Bolsa Palha', 'bolsa-palha', 'Bolsa de palha com alça de couro sintético.', 119.90, null, (select id from categorias where slug='acessorios'), true, true)
  on conflict (slug) do nothing
  returning id, slug, tamanho_unico
)
insert into variacoes (produto_id, tamanho, cor, estoque)
select n.id, t.tamanho, c.cor, (3 + (random() * 7)::int)
  from novos n
  cross join lateral (
    select unnest(case when n.tamanho_unico then array['Único'] else array['P','M','G'] end) as tamanho
  ) t
  cross join lateral (
    select unnest(case n.slug
      when 'vestido-midi-linho'   then array['Areia','Verde Oliva']
      when 'blusa-ciganinha'      then array['Branco','Preto']
      when 'calca-alfaiataria'    then array['Preto','Bege']
      when 'calca-jeans-wide-leg' then array['Jeans Claro']
      when 'bolsa-palha'          then array['Natural']
      else array['Off White','Marrom'] end) as cor
  ) c
on conflict do nothing;
