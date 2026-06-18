import Link from "next/link";

export default function Home() {
  return (
    <main className="min-h-screen bg-slate-50">
      <section className="mx-auto flex min-h-screen max-w-5xl flex-col justify-center px-6 py-12">
        <div className="max-w-3xl">
          <p className="mb-3 text-sm font-semibold uppercase tracking-[0.18em] text-brand-600">
            Servicio Técnico
          </p>
          <h1 className="text-4xl font-bold tracking-tight text-slate-950 sm:text-5xl">
            Sistema de Encuestas de Calidad
          </h1>
          <p className="mt-5 text-lg leading-8 text-slate-600">
            Recopilá respuestas de clientes, revisá indicadores administrativos y obtené un análisis automático para mejorar la atención técnica.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link className="rounded-md bg-brand-600 px-5 py-3 font-semibold text-white shadow-soft hover:bg-brand-700" href="/encuesta">
              Responder encuesta
            </Link>
            <Link className="rounded-md border border-slate-300 bg-white px-5 py-3 font-semibold text-slate-800 hover:bg-slate-100" href="/dashboard">
              Ver dashboard
            </Link>
            <Link className="rounded-md border border-slate-300 bg-white px-5 py-3 font-semibold text-slate-800 hover:bg-slate-100" href="/analisis-ia">
              Análisis IA
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
