import Link from "next/link";
import type { Metadata } from "next";
import { TITULAR } from "@/lib/directorio";

export const metadata: Metadata = {
  title: "Aviso legal y datos del titular",
  description: "Información legal de FitnessFácil.es — Mkt Web 360 SLU, CIF B87679304.",
  alternates: { canonical: "/aviso-legal" },
};

export default function AvisoLegalPage() {
  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-12">
      <nav className="text-gray-400 text-sm mb-6">
        <Link href="/" className="hover:text-green-700">Inicio</Link>
        <span className="mx-2">›</span>
        <span className="text-gray-700">Aviso legal</span>
      </nav>

      <h1 className="text-3xl font-extrabold text-gray-900 mb-8">Aviso legal</h1>

      <div className="space-y-6 text-gray-700 text-sm leading-relaxed">
        <section>
          <h2 className="text-lg font-extrabold text-gray-900 mb-2">1. Identificación del titular</h2>
          <ul className="space-y-1">
            <li><strong>Razón social:</strong> Mkt Web 360 SLU</li>
            <li><strong>CIF:</strong> B87679304</li>
            <li><strong>Domicilio social:</strong> España</li>
            <li><strong>Email:</strong> info@mktweb360.com (también desde la página de <Link href="/contacto" className="text-green-700 hover:underline">contacto</Link>)</li>
            <li><strong>Sitio web:</strong> https://www.fitnessfacil.es</li>
          </ul>
        </section>
        <section>
          <h2 className="text-lg font-extrabold text-gray-900 mb-2">2. Objeto y ámbito</h2>
          <p>El presente Aviso Legal regula el acceso y uso del sitio web www.fitnessfacil.es, titularidad de Mkt Web 360 SLU. El acceso al sitio implica la aceptación de este Aviso Legal.</p>
        </section>
        <section>
          <h2 className="text-lg font-extrabold text-gray-900 mb-2">3. Propiedad intelectual</h2>
          <p>Todos los contenidos del sitio son titularidad de Mkt Web 360 SLU o de terceros que han autorizado su uso. Queda prohibida la reproducción sin autorización expresa.</p>
        </section>
        <section>
          <h2 className="text-lg font-extrabold text-gray-900 mb-2">4. Aviso de salud</h2>
          <p>El contenido de FitnessFácil.es es de carácter informativo únicamente y no constituye consejo médico. Consulta con un profesional de salud antes de iniciar cualquier programa de ejercicio o tomar suplementos deportivos.</p>
        </section>
        <section>
          <h2 className="text-lg font-extrabold text-gray-900 mb-2">5. Información sobre afiliados</h2>
          <p>FitnessFácil.es participa en programas de afiliación con distintos proveedores. Los enlaces de afiliado pueden generar comisión sin coste adicional para el usuario. Consulta el detalle en nuestra <Link href="/politica-de-privacidad" className="text-green-700 hover:underline">política de privacidad</Link> y, sobre las cookies que se usan, en la <Link href="/politica-de-cookies" className="text-green-700 hover:underline">política de cookies</Link>.</p>
        </section>
        <section>
          <h2 className="text-lg font-extrabold text-gray-900 mb-2">6. Legislación aplicable</h2>
          <p>Este Aviso Legal se rige por la legislación española. Para cualquier controversia, las partes se someten a los juzgados y tribunales competentes.</p>
        </section>
        <section>
          <h2 className="text-lg font-extrabold text-gray-900 mb-2">7. Directorio de empresas</h2>
          <p>El directorio de empresas de este sitio lo edita {TITULAR.razon}. Las fichas las redactan las propias empresas y su publicación no implica recomendación ni aval. Las <Link href="/directorio/condiciones" className="text-green-700 hover:underline">condiciones del directorio</Link> explican qué revisamos, cómo avisar de un contenido y cómo darse de baja. La ficha de {TITULAR.razon} en el directorio está identificada como ficha de la empresa editora.</p>
        </section>
        <p className="text-xs text-gray-400">Última actualización: diciembre de 2026</p>
      </div>
    </div>
  );
}
