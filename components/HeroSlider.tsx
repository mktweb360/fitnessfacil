"use client";
import Link from "next/link";
import { useEffect, useState, type ReactNode } from "react";

export interface HeroSlide {
  badge: string;
  title: ReactNode;
  text: string;
  cta: { label: string; href: string };
  cta2?: { label: string; href: string };
  image?: { src: string; alt: string }; // foto de producto
  star?: boolean; // diapositiva de producto estrella: fondo oscuro con acento naranja
}

interface Props {
  slides: HeroSlide[];
  background: ReactNode; // imagen de fondo de la primera diapositiva (next/image desde el servidor)
  intervalMs?: number;
}

/**
 * Cabecera con varias diapositivas. La primera lleva el H1 de la página y la imagen de fondo
 * (elemento LCP); las demás son h2. Todas están en el HTML; solo cambia cuál se ve.
 * Avanza en un solo sentido y vuelve a la primera. Flechas, puntos, pausa con ratón o foco
 * y sin movimiento automático si el usuario prefiere menos movimiento.
 */
export default function HeroSlider({ slides, background, intervalMs = 6000 }: Props) {
  const n = slides.length;
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused || n < 2) return;
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
    const id = setInterval(() => setActive((a) => (a + 1) % n), intervalMs);
    return () => clearInterval(id);
  }, [paused, n, intervalMs]);

  return (
    <section
      aria-roledescription="carrusel"
      aria-label="Equipamiento fitness para entrenar en casa"
      className="relative overflow-hidden text-white"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={() => setPaused(false)}
    >
      <div className="grid" style={{ minHeight: 520 }}>
        {slides.map((s, i) => {
          const on = i === active;
          const Title = i === 0 ? "h1" : "h2";
          return (
            <div
              key={i}
              aria-hidden={!on}
              className={`relative col-start-1 row-start-1 flex items-center overflow-hidden px-4 py-24 transition-opacity duration-700 ease-in-out ${on ? "opacity-100 z-10" : "opacity-0 z-0 pointer-events-none"}`}
            >
              {i === 0 ? (
                background
              ) : (
                <div className="absolute inset-0 overflow-hidden bg-slate-950" aria-hidden="true">
                  <div className="absolute -right-24 -top-24 h-[520px] w-[520px] rounded-full bg-orange-500/90" />
                  <div className="absolute -right-10 bottom-[-180px] h-[360px] w-[360px] rounded-full bg-orange-400/30" />
                  <div className="absolute inset-y-0 left-0 w-2/3 bg-gradient-to-r from-slate-950 via-slate-950/95 to-transparent" />
                </div>
              )}
              <div className={`relative z-10 mx-auto w-full max-w-5xl px-8 sm:px-12 ${s.image ? "flex flex-col-reverse items-center gap-6 md:grid md:grid-cols-[1.1fr_1fr] md:gap-10" : "text-center"}`}>
                <div className={s.image ? "text-center md:text-left" : ""}>
                  <span className="inline-block bg-orange-500 text-white text-xs font-bold px-3 py-1 rounded-full mb-4 uppercase tracking-wide">{s.badge}</span>
                  <Title className={`font-extrabold mb-5 leading-tight [text-shadow:0_2px_12px_rgba(0,0,0,0.55)] ${s.star ? (typeof s.title === "string" && s.title.length > 45 ? "text-2xl md:text-4xl" : "text-3xl md:text-5xl") : "text-4xl md:text-5xl"}`}>{s.title}</Title>
                  <p className={`text-lg md:text-xl text-green-100 mb-8 [text-shadow:0_2px_10px_rgba(0,0,0,0.55)] ${s.image ? "" : "max-w-2xl mx-auto"}`}>{s.text}</p>
                  <div className={`flex flex-col sm:flex-row gap-4 ${s.image ? "justify-center md:justify-start" : "justify-center"}`}>
                    <Link href={s.cta.href} tabIndex={on ? undefined : -1} className="bg-orange-500 hover:bg-orange-400 text-white font-bold px-8 py-3.5 rounded-xl transition-colors text-lg">{s.cta.label}</Link>
                    {s.cta2 && (
                      <Link href={s.cta2.href} tabIndex={on ? undefined : -1} className="border-2 border-white text-white hover:bg-white hover:text-green-700 font-bold px-8 py-3.5 rounded-xl transition-colors text-lg">{s.cta2.label}</Link>
                    )}
                  </div>
                </div>
                {s.image && (
                  <div className="w-full">
                    <div className="aspect-square max-h-[200px] md:max-h-[380px] mx-auto rounded-3xl bg-white p-4 shadow-2xl ring-4 ring-white/10 md:rotate-2">
                      <img src={s.image.src} alt={s.image.alt} className="h-full w-full object-contain" loading="lazy" />
                    </div>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {n > 1 && (
        <>
          <button type="button" aria-label="Diapositiva anterior" onClick={() => setActive((a) => (a - 1 + n) % n)}
            className="absolute left-2 sm:left-4 top-1/2 -translate-y-1/2 z-20 h-11 w-11 rounded-full bg-black/30 hover:bg-black/50 text-3xl leading-none text-white">‹</button>
          <button type="button" aria-label="Diapositiva siguiente" onClick={() => setActive((a) => (a + 1) % n)}
            className="absolute right-2 sm:right-4 top-1/2 -translate-y-1/2 z-20 h-11 w-11 rounded-full bg-black/30 hover:bg-black/50 text-3xl leading-none text-white">›</button>
          <div className="absolute bottom-5 left-0 right-0 z-20 flex justify-center gap-2" role="tablist" aria-label="Diapositivas">
            {slides.map((_, i) => (
              <button key={i} type="button" role="tab" aria-selected={i === active} aria-label={`Ir a la diapositiva ${i + 1}`} onClick={() => setActive(i)}
                className={`h-2.5 rounded-full transition-all ${i === active ? "w-7 bg-orange-400" : "w-2.5 bg-white/60 hover:bg-white"}`} />
            ))}
          </div>
        </>
      )}
    </section>
  );
}
