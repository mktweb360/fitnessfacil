"use client";
import { Children, useEffect, useRef, useState, type ReactNode } from "react";

const BATCH = 24;

/**
 * Cuadrícula que muestra los primeros productos y va cargando más al hacer scroll.
 * Los primeros BATCH salen en el HTML servido; el resto se revela al acercarse al final.
 * El botón «Ver más» sirve de alternativa si el navegador no admite IntersectionObserver.
 */
export default function InfiniteGrid({ children }: { children: ReactNode }) {
  const items = Children.toArray(children);
  const [count, setCount] = useState(BATCH);
  const [observerOk, setObserverOk] = useState(true);
  const sentinel = useRef<HTMLDivElement>(null);
  const total = items.length;
  const done = count >= total;

  useEffect(() => {
    if (done) return;
    if (typeof IntersectionObserver === "undefined") {
      setObserverOk(false);
      return;
    }
    const el = sentinel.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setCount((c) => Math.min(c + BATCH, total));
        }
      },
      { rootMargin: "800px 0px" }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [done, total, count]);

  return (
    <>
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
        {items.slice(0, count)}
      </div>
      {!done && (
        <div ref={sentinel} className="mt-8 text-center" aria-live="polite">
          {observerOk ? (
            <p className="text-sm text-gray-500">Cargando más productos…</p>
          ) : (
            <button
              type="button"
              onClick={() => setCount((c) => Math.min(c + BATCH, total))}
              className="rounded-xl bg-green-700 px-6 py-3 text-sm font-bold text-white hover:bg-green-600"
            >
              Ver más productos
            </button>
          )}
        </div>
      )}
    </>
  );
}
