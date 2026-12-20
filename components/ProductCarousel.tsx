"use client";
import { useEffect, useRef, useState } from "react";

export interface CarouselItem {
  href: string; // enlace de afiliado generado con offerUrl(); nunca escrito a mano
  image: string;
  name: string;
  store: string; // «Amazon» o «Decathlon», solo para la etiqueta accesible
}

/**
 * Fila a ancho completo con fotos de productos que avanza sola y se puede arrastrar.
 * Cada foto lleva al comercio con el enlace de afiliado (los clics los mide Analytics.tsx).
 * Se pausa con el ratón encima, al enfocar con teclado o al tocar, y no se mueve sola
 * si el usuario prefiere menos movimiento.
 */
export default function ProductCarousel({ items }: { items: CarouselItem[] }) {
  const ref = useRef<HTMLDivElement>(null);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused || items.length < 2) return;
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
    const id = setInterval(() => {
      const el = ref.current;
      if (!el) return;
      const first = el.firstElementChild as HTMLElement | null;
      const step = first ? first.offsetWidth + 16 : 220;
      if (el.scrollLeft + el.clientWidth >= el.scrollWidth - 4) {
        el.scrollTo({ left: 0, behavior: "smooth" });
      } else {
        el.scrollBy({ left: step, behavior: "smooth" });
      }
    }, 3000);
    return () => clearInterval(id);
  }, [paused, items.length]);

  if (items.length === 0) return null;

  return (
    <section aria-label="Productos destacados de la categoría" className="w-full bg-white border-b border-gray-200">
      <div
        ref={ref}
        className="flex gap-4 overflow-x-auto snap-x snap-mandatory px-4 py-4 [scrollbar-width:thin]"
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
        onFocusCapture={() => setPaused(true)}
        onBlurCapture={() => setPaused(false)}
        onTouchStart={() => setPaused(true)}
      >
        {items.map((it) => (
          <a
            key={it.href}
            href={it.href}
            target="_blank"
            rel="sponsored nofollow noopener noreferrer"
            aria-label={`${it.name} en ${it.store}`}
            className="snap-start shrink-0 w-40 sm:w-48 md:w-56 group"
          >
            <span className="block aspect-square overflow-hidden rounded-xl bg-gray-50 border border-gray-200">
              <img
                src={it.image}
                alt={it.name}
                className="h-full w-full object-contain p-2 transition-transform duration-300 group-hover:scale-105"
                loading="lazy"
              />
            </span>
            <span className="mt-2 block text-xs text-gray-700 line-clamp-2">{it.name}</span>
          </a>
        ))}
      </div>
    </section>
  );
}
