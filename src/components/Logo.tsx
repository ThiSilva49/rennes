// Marca: "lennes" em caixa baixa com o furo de etiqueta no lugar do pingo.
export function Logo({ className = '' }: { className?: string }) {
  return (
    <span className={`inline-flex items-start font-display font-black leading-none tracking-tight ${className}`}>
      lennes
      <span aria-hidden className="ml-0.5 mt-[0.15em] h-[0.22em] w-[0.22em] rounded-full border-[0.06em] border-hibisco" />
    </span>
  );
}
