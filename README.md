# Lennes — Loja virtual

Site da loja de roupas **Lennes** ([@lojalennes](https://www.instagram.com/lojalennes/)), com vitrine, sacola, pedidos e painel administrativo.

**Stack:** Next.js 14 (App Router) · TypeScript · Tailwind CSS · Supabase (PostgreSQL, Auth, Storage) · Recharts

## Camadas do projeto

| Camada | O que tem | Onde |
|---|---|---|
| **Front-end** | Home, catálogo com filtros (categoria, tamanho, busca, preço), página do produto, sacola e checkout | `src/app/(loja)` |
| **Back-end** | Server Actions, middleware de autenticação, painel admin (produtos, fotos, estoque, pedidos, categorias, relatórios) | `src/app/admin`, `src/middleware.ts`, `src/app/(loja)/carrinho/actions.ts` |
| **Dados** | PostgreSQL com 5 tabelas, funções transacionais, RLS e bucket de fotos | `supabase/schema.sql` |

## Modelo de dados

```mermaid
erDiagram
  categorias ||--o{ produtos : "agrupa"
  produtos ||--|{ variacoes : "tem"
  pedidos ||--|{ itens_pedido : "contém"
  variacoes ||--o{ itens_pedido : "vendida em"

  categorias { bigint id PK; text nome; text slug }
  produtos { bigint id PK; text nome; text descricao; numeric preco; numeric preco_promocional; text[] imagens; bool tamanho_unico; bool ativo; bool destaque }
  variacoes { bigint id PK; bigint produto_id FK; text tamanho; text cor; int estoque }
  pedidos { bigint id PK; text cliente_nome; text cliente_telefone; text status; numeric total; timestamptz created_at }
  itens_pedido { bigint id PK; bigint pedido_id FK; bigint variacao_id FK; int quantidade; numeric preco_unitario }
```

- **Variações:** cada combinação de tamanho e cor tem seu próprio estoque. Peças de **tamanho único** usam o tamanho `Único`, e a loja esconde a escolha de tamanho.
- **`criar_pedido()`:** numa única transação, valida o estoque, usa o preço do banco (não o do navegador), grava o pedido e baixa o estoque. Se faltar uma peça, nada é gravado.
- **`atualizar_status_pedido()`:** quando um pedido é cancelado, as peças voltam para o estoque.
- **`relatorio_vendas(dias)`:** traz faturamento, número de pedidos, peças vendidas, ticket médio, vendas por dia, mais vendidos e vendas por categoria.
- **RLS:** o visitante só lê o catálogo. Pedidos entram apenas pela função. A usuária logada (a dona da loja) tem acesso total.

## Como rodar

1. Crie um projeto em [supabase.com](https://supabase.com).
2. No **SQL Editor**, rode `supabase/schema.sql` e depois (opcional) `supabase/seed.sql` com os produtos de exemplo.
3. Em **Authentication → Users → Add user**, crie o login da dona da loja (e-mail + senha). Em **Authentication → Sign In / Providers**, desative o cadastro público (*Allow new users to sign up*).
4. Copie `.env.example` para `.env.local` e preencha a URL e a anon key (em *Project Settings → API*) e o WhatsApp da loja.
5. Rode:
   ```bash
   npm install
   npm run dev
   ```
6. A loja fica em `http://localhost:3000` e o painel em `http://localhost:3000/admin`.

Para publicar, suba o projeto na **Vercel** e configure as mesmas variáveis de ambiente.

## Painel admin

- **Produtos:** nome, descrição, preço, preço promocional, categoria, várias fotos (a primeira é a capa), tamanhos (PP a XG ou personalizados, como 38 ou 40), **tamanho único**, cores e estoque por combinação. Também dá pra ocultar a peça do site ou marcá-la como destaque.
- **Estoque:** edição rápida das quantidades, com filtros de estoque baixo e esgotados.
- **Pedidos:** detalhes, mudança de status e botão para falar com a cliente no WhatsApp.
- **Categorias:** criar e excluir.
- **Relatórios:** indicadores e gráficos de 7, 30 ou 90 dias, além de alerta de estoque baixo.

## Fluxo de compra

Vitrine → escolhe cor e tamanho → sacola → preenche os dados → o pedido é gravado no banco (o estoque baixa) → a cliente envia o resumo para o WhatsApp da loja, onde combina o pagamento e a entrega.

---

## 📌 Autor

Desenvolvido por **Thiago Silva**

- GitHub: [ThiSilva49](https://github.com/ThiSilva49)
- LinkedIn: [thiago-silva49](https://www.linkedin.com/in/thiago-silva49/)

⭐ Se curtiu o projeto, deixe uma estrela!

---

## 🎓 Demonstração para apresentação

A pasta [`demo/`](demo/index.html) tem uma versão do site que funciona sozinha, num único arquivo HTML, com 12 peças de exemplo e pedidos fictícios. Não precisa de Supabase nem de `npm install`: é só abrir o `demo/index.html` no navegador.

Dá para mostrar a vitrine com a arara 3D, os filtros da loja, a página do produto, a sacola, a finalização do pedido (com a mensagem para o WhatsApp) e o painel admin com relatórios, pedidos e estoque. Os pedidos feitos na demo aparecem no painel e baixam o estoque na hora.
