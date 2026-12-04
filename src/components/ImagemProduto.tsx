import { Shirt } from 'lucide-react';

// Foto do produto ou, enquanto não houver foto, um tecido liso com o nome da peça.
export function ImagemProduto({ src, alt, className = '' }: { src?: string | null; alt: string; className?: string }) {
  if (src) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={src} alt={alt} draggable={false} className={`h-full w-full object-cover ${className}`} loading="lazy" />;
  }
  return (
    <div
      className={`flex h-full w-full flex-col items-center justify-center gap-3 bg-lilas text-ameixa/35 ${className}`}
      style={{ backgroundImage: 'repeating-linear-gradient(45deg, rgba(42,22,48,.035) 0 2px, transparent 2px 7px)' }}
    >
      <Shirt className="h-12 w-12" strokeWidth={1.1} />
      <span className="px-5 text-center font-display text-lg font-semibold leading-tight">{alt}</span>
    </div>
  );
}
