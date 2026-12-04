import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        nevoa: '#F3F0F7',              // fundo: névoa lilás
        lilas: '#E4DCEE',              // superfícies secundárias
        ameixa: { DEFAULT: '#2A1630', suave: '#6E5A74' }, // texto
        hibisco: { DEFAULT: '#D9366F', escuro: '#B0245A' }, // ação
        frevo: '#F2B93B',              // detalhe (etiquetas, promo)
      },
      fontFamily: {
        display: ['"Darker Grotesque"', 'system-ui', 'sans-serif'],
        sans: ['Figtree', 'system-ui', '-apple-system', 'Segoe UI', 'sans-serif'],
      },
      boxShadow: {
        peca: '0 1px 0 rgba(42,22,48,.06), 0 18px 40px -18px rgba(42,22,48,.45)',
      },
    },
  },
  plugins: [],
};
export default config;
