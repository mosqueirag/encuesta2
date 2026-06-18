"use client";

import { useEffect, useMemo, useState } from "react";
import BarChart from "@/components/BarChart";
import Loading from "@/components/Loading";
import Nav from "@/components/Nav";
import StatCard from "@/components/StatCard";
import { QUESTIONS } from "@/lib/surveyOptions";

const emptyFilters = { id: "", from: "", to: "", satisfaction: "", effectiveness: "" };

function buildQuery(filters) {
  const params = new URLSearchParams();
  Object.entries(filters).forEach(([key, value]) => {
    if (value) params.set(key, value);
  });
  return params.toString();
}

function formatDateTime(value) {
  const date = new Date(value);
  return {
    date: date.toLocaleDateString("es-AR"),
    time: date.toLocaleTimeString("es-AR", { hour: "2-digit", minute: "2-digit" }),
  };
}

export default function DashboardPage() {
  const [filters, setFilters] = useState(emptyFilters);
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const query = useMemo(() => buildQuery(filters), [filters]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    fetch(`/api/responses?${query}`)
      .then((response) => {
        if (!response.ok) throw new Error("No se pudieron cargar las respuestas.");
        return response.json();
      })
      .then((payload) => {
        if (active) {
          setData(payload);
          setError("");
        }
      })
      .catch((err) => active && setError(err.message))
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, [query]);

  function updateFilter(key, value) {
    setFilters((current) => ({ ...current, [key]: value }));
  }

  const metrics = data?.metrics;

  return (
    <main className="min-h-screen bg-slate-50">
      <Nav />
      <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="mb-6 flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.18em] text-brand-600">Administración</p>
            <h1 className="mt-2 text-3xl font-bold text-slate-950">Dashboard de respuestas</h1>
            <p className="mt-3 text-slate-600">Filtre, mida y exporte la calidad percibida del servicio técnico.</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <a className="rounded-md border border-slate-300 bg-white px-4 py-2 font-semibold text-slate-800 hover:bg-slate-100" href={`/api/export?format=csv&${query}`}>
              Exportar CSV
            </a>
            <a className="rounded-md bg-brand-600 px-4 py-2 font-semibold text-white hover:bg-brand-700" href={`/api/export?format=xls&${query}`}>
              Exportar Excel
            </a>
          </div>
        </div>

        <div className="mb-6 grid gap-3 rounded-lg border border-slate-200 bg-white p-4 shadow-soft md:grid-cols-5">
          <input className="focus-ring rounded-md border border-slate-300 px-3 py-2" placeholder="ID" value={filters.id} onChange={(e) => updateFilter("id", e.target.value)} />
          <input className="focus-ring rounded-md border border-slate-300 px-3 py-2" type="date" value={filters.from} onChange={(e) => updateFilter("from", e.target.value)} />
          <input className="focus-ring rounded-md border border-slate-300 px-3 py-2" type="date" value={filters.to} onChange={(e) => updateFilter("to", e.target.value)} />
          <select className="focus-ring rounded-md border border-slate-300 px-3 py-2" value={filters.satisfaction} onChange={(e) => updateFilter("satisfaction", e.target.value)}>
            <option value="">Satisfacción</option>
            {["1", "2", "3", "4", "5"].map((value) => <option key={value} value={value}>{value}</option>)}
          </select>
          <select className="focus-ring rounded-md border border-slate-300 px-3 py-2" value={filters.effectiveness} onChange={(e) => updateFilter("effectiveness", e.target.value)}>
            <option value="">Efectividad</option>
            {QUESTIONS[2].options.map((value) => <option key={value} value={value}>{value}</option>)}
          </select>
          <button className="rounded-md border border-slate-300 px-4 py-2 font-semibold hover:bg-slate-100 md:col-span-5 lg:col-span-1" onClick={() => setFilters(emptyFilters)}>
            Limpiar filtros
          </button>
        </div>

        {error ? <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-red-800">{error}</div> : null}
        {loading ? <Loading /> : null}

        {!loading && data ? (
          <>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-6">
              <StatCard label="Total de encuestas" value={metrics.total} />
              <StatCard label="Promedio satisfacción" value={metrics.averageSatisfaction.toFixed(1)} detail="sobre 5" />
              <StatCard label="Respuestas positivas" value={`${Math.round(metrics.positivePercentage)}%`} />
              <StatCard label="Problemas resueltos" value={`${Math.round(metrics.solvedPercentage)}%`} />
              <StatCard label="Comentarios" value={metrics.commentsCount} />
              <StatCard label="Respuestas negativas" value={metrics.negativeCount} />
            </div>

            <div className="mt-6 grid gap-4 lg:grid-cols-2">
              {data.charts.map((chart) => <BarChart key={chart.key} title={chart.title} data={chart.data} />)}
            </div>

            <div className="mt-6 overflow-hidden rounded-lg border border-slate-200 bg-white shadow-soft">
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-slate-200 text-sm">
                  <thead className="bg-slate-100 text-left text-slate-700">
                    <tr>
                      {["ID", "Fecha", "Hora", "Atención", "Puntualidad", "Solución", "Satisfacción", "Comentario"].map((head) => (
                        <th key={head} className="px-4 py-3 font-semibold">{head}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {data.responses.map((row) => {
                      const parts = formatDateTime(row.created_at);
                      return (
                        <tr key={row.id} className="align-top hover:bg-slate-50">
                          <td className="whitespace-nowrap px-4 py-3 font-semibold text-slate-950">{row.survey_code}</td>
                          <td className="whitespace-nowrap px-4 py-3">{parts.date}</td>
                          <td className="whitespace-nowrap px-4 py-3">{parts.time}</td>
                          <td className="px-4 py-3">{row.attention_professionalism}</td>
                          <td className="px-4 py-3">{row.response_time_punctuality}</td>
                          <td className="px-4 py-3">{row.solution_effectiveness}</td>
                          <td className="px-4 py-3 font-semibold">{row.general_satisfaction}</td>
                          <td className="min-w-64 px-4 py-3">{row.additional_comment || "-"}</td>
                        </tr>
                      );
                    })}
                    {data.responses.length === 0 ? (
                      <tr><td colSpan={8} className="px-4 py-8 text-center text-slate-500">No hay respuestas para los filtros seleccionados.</td></tr>
                    ) : null}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        ) : null}
      </section>
    </main>
  );
}
