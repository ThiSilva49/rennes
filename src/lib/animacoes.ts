// Faz uma cópia da foto voar até o botão da sacola e avisa o cabeçalho.
export function voarParaSacola(origem: HTMLElement | null) {
  const destino = document.querySelector<HTMLElement>('[data-sacola]');
  if (!origem || !destino || matchMedia('(prefers-reduced-motion: reduce)').matches) {
    window.dispatchEvent(new Event('sacola:adicionou'));
    return;
  }
  const de = origem.getBoundingClientRect();
  const para = destino.getBoundingClientRect();
  const copia = origem.cloneNode(true) as HTMLElement;
  Object.assign(copia.style, {
    position: 'fixed', left: `${de.left}px`, top: `${de.top}px`, width: `${de.width}px`, height: `${de.height}px`,
    margin: '0', zIndex: '60', pointerEvents: 'none', borderRadius: '28px', overflow: 'hidden',
  });
  document.body.appendChild(copia);

  const dx = para.left + para.width / 2 - (de.left + de.width / 2);
  const dy = para.top + para.height / 2 - (de.top + de.height / 2);
  const anim = copia.animate(
    [
      { transform: 'translate(0,0) scale(1) rotate(0)', opacity: 1 },
      { transform: `translate(${dx * 0.55}px, ${dy * 0.35 - 80}px) scale(.45) rotate(-8deg)`, opacity: 1, offset: 0.55 },
      { transform: `translate(${dx}px, ${dy}px) scale(.06) rotate(-18deg)`, opacity: 0.4 },
    ],
    { duration: 800, easing: 'cubic-bezier(.5,0,.3,1)' },
  );
  anim.onfinish = () => {
    copia.remove();
    window.dispatchEvent(new Event('sacola:adicionou'));
  };
}
