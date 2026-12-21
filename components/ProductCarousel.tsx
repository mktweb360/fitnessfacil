"use client";
import { useCallback, useEffect, useRef, useState } from "react";

export interface CarouselItem {
  href: string; // enlace de afiliado generado con offerUrl(); nunca escrito a mano
  image: string;
  name: string;
  store: string; // «Amazon» o «Decathlon», solo para la etiqueta accesible
}

const GAP = 16;
const COPIES = 3;

function visibleFor(width: number) {
  if (width < 520) return 2;
  if (width < 768) return 3;
  if (width < 1100) return 4;
  return 5;
}

/**
 * Carrusel circular a ancho completo: avanza solo en un sentido y, tras la última foto,
 * vuelve a mostrar la primera sin retroceso. Flechas laterales, puntos y deslizamiento táctil.
 * Cada foto lleva al comercio con el enlace de afiliado (los clics los mide Analytics.tsx).
 * Se pausa con el ratón encima, al enfocar con teclado o al tocar, y no se mueve sola
 * si el usuario prefiere menos movimiento.
 */
export default function ProductCarousel({ items }: { items: CarouselItem[] }) {
  const n = items.length;
  const wrapRef = useRef<HTMLDivElement>(null);
  const touchX = useRef<number | null>(null);
  const [width, setWidth] = useState(1024);
  const [idx, setIdx] = useState(n); // empieza en la segunda copia para poder ir hacia atrás
  const [animate, setAnimate] = useState(true);
  const [paused, setPaused] = useState(false);

  const visible = Math.min(visibleFor(width), Math.max(n, 1));
  const loop = n > visible;
  const slideW = (width - GAP * (visible - 1)) / visible;
  const step = slideW + GAP;

  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setWidth(el.clientWidth));
    setWidth(el.clientWidth);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const next = useCallback(() => { setAnimate(true); setIdx((i) => i + 1); }, []);
  const prev = useCallback(() => { setAnimate(true); setIdx((i) => i - 1); }, []);
  const goPage = (p: number) => { setAnimate(true); setIdx(n + p * visible); };

  // Autoavance en un solo sentido
  useEffect(() => {
    if (paused || !loop) return;
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
    const id = setInterval(next, 3000);
    return () => clearInterval(id);
  }, [paused, loop, next]);

  // Al acabar la transición, volvemos a la copia central sin animar (el salto no se nota)
  const onEnd = () => {
    if (idx >= 2 * n) { setAnimate(false); setIdx(idx - n); }
    else if (idx < n) { setAnimate(false); setIdx(idx + n); }
  };
  useEffect(() => {
    if (!animate) { const r = requestAnimationFrame(() => setAnimate(true)); return () => cancelAnimationFrame(r); }
  }, [animate]);

  if (n === 0) return null;

  const pages = Math.ceil(n / visible);
  const activePage = Math.floor((((idx % n) + n) % n) / visible);
  const list = loop ? Array.from({ length: COPIES }, (_, c) => items.map((it) => ({ it, c }))).flat() : items.map((it) => ({ it, c: 1 }));
  const offset = loop ? idx * step : 0;

  return (
    <section
      aria-label="Productos destacados"
      aria-roledescription="carrusel"
      className="w-full bg-white border-b border-gray-200 py-5"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={() => setPaused(false)}
      onTouchStart={(e) => { setPaused(true); touchX.current = e.touches[0].clientX; }}
      onTouchEnd={(e) => {
        const x0 = touchX.current; touchX.current = null; setPaused(false);
        if (x0 === null || !loop) return;
        const dx = e.changedTouches[0].clientX - x0;
        if (dx < -40) next(); else if (dx > 40) prev();
      }}
    >
      <div className="relative mx-auto max-w-[1400px] px-4 sm:px-12">
        {loop && (
          <>
            <button type="button" onClick={prev} aria-label="Anterior"
              className="absolute left-1 sm:left-2 top-[calc(50%-1.25rem)] z-10 h-10 w-10 rounded-full bg-white/90 border border-gray-200 shadow text-2xl leading-none text-gray-700 hover:bg-white hover:text-green-700">
              ‹
            </button>
            <button type="button" onClick={next} aria-label="Siguiente"
              className="absolute right-1 sm:right-2 top-[calc(50%-1.25rem)] z-10 h-10 w-10 rounded-full bg-white/90 border border-gray-200 shadow text-2xl leading-none text-gray-700 hover:bg-white hover:text-green-700">
              ›
            </button>
          </>
        )}
        <div ref={wrapRef} className="overflow-hidden">
          <div
            className="flex"
            style={{
              gap: GAP,
              transform: `translateX(${-offset}px)`,
              transition: animate && loop ? "transform 500ms ease-in-out" : "none",
            }}
            onTransitionEnd={onEnd}
          >
            {list.map(({ it, c }, i) => {
              const original = !loop || c === 1;
              return (
                <a
                  key={`${c}-${it.href}-${i}`}
                  href={it.href}
                  target="_blank"
                  rel="sponsored nofollow noopener noreferrer"
                  aria-label={`${it.name} en ${it.store}`}
                  aria-hidden={original ? undefined : true}
                  tabIndex={original ? undefined : -1}
                  style={{ width: slideW }}
                  className="shrink-0 group"
                >
                  <span className="block aspect-square overflow-hidden rounded-xl bg-gray-50 border border-gray-200">
                    <img src={it.image} alt={original ? it.name : ""} className="h-full w-full object-contain p-2 transition-transform duration-300 group-hover:scale-105" loading="lazy" />
                  </span>
                  <span className="mt-2 block text-xs text-gray-700 line-clamp-2">{it.name}</span>
                </a>
              );
            })}
          </div>
        </div>
        {loop && pages > 1 && (
          <div className="mt-4 flex justify-center gap-2" role="tablist" aria-label="Páginas del carrusel">
            {Array.from({ length: pages }, (_, p) => (
              <button key={p} type="button" role="tab" aria-selected={p === activePage} aria-label={`Ir al grupo ${p + 1}`}
                onClick={() => goPage(p)}
                className={`h-2.5 rounded-full transition-all ${p === activePage ? "w-6 bg-green-700" : "w-2.5 bg-gray-300 hover:bg-gray-400"}`} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
