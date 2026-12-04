import type { Metadata } from 'next';
import '@fontsource/darker-grotesque/600.css';
import '@fontsource/darker-grotesque/800.css';
import '@fontsource/darker-grotesque/900.css';
import '@fontsource/figtree/400.css';
import '@fontsource/figtree/500.css';
import '@fontsource/figtree/600.css';
import './globals.css';
import { CarrinhoProvider } from '@/components/CarrinhoProvider';

export const metadata: Metadata = {
  title: 'Lennes | Moda feminina',
  description: 'Roupas e acessórios com estilo. Compre online e receba ou retire na loja.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR">
      <body>
        <CarrinhoProvider>{children}</CarrinhoProvider>
      </body>
    </html>
  );
}
