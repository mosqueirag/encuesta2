"use client";

import { useEffect, useMemo, useState } from "react";
import Loading from "@/components/Loading";
import Nav from "@/components/Nav";
import StatCard from "@/components/StatCard";

const tabs = [
  { key: "resumen", label: "Resumen" },
  { key: "estadistica", label: "Estadística" },
  { key: "drivers", label: "Drivers" },
  { key: "riesgo", label: "Riesgo" },
  { key: "comentarios", label: "Comentarios" },
  { key: "acciones", label: "Acciones" },
];

function Section({ title, children, eyebrow }) {
  return (
    <section className="rounded-lg border border-slate-200 bg-white p-5 shadow-soft">
      {eyebrow ? <p className="mb-2 text-xs font-semibold uppercase tracking-[0.16em] text-brand-600">{eyebrow}</p> : null}
      <h2 className="text-lg font-bold text-slate-950">{title}</h2>
      <div className="mt-3 text-slate-700">{children}</div>
    </section>
  );
}

function List({ items }) {
  return (
    <ul className="space-y-2">
      {(items || []).map((item) => (
        <li key={item} className="rounded-md bg-slate-50 px-3 py-2 leading-6">
          {item}
        </li>
      ))}
    </ul>
  );
}

function MiniBarChart({ title, data }) {
  const [active, setActive] = useState(null);
  const max = Math.max(1, ...(data || []).map((item) => item.value));

  return (
    <div className="rounded-lg border border-slate-200 bg-white p-4 shadow-soft">
      <div className="mb-4 flex items-start justify-between gap-3">
        <h3 className="font-semibold text-slate-950">{title}</h3>
        {active ? (
          <span className="rounded-full bg-brand-50 px-3 py-1 text-xs font-semibold text-brand-700">
            {active.percentage}% del total
          </span>
        ) : null}
      </div>
      <div className="space-y-3">
        {(data || []).map((item) => (
          <button
            key={item.label}
            type="button"
            onMouseEnter={() => setActive(item)}
            onFocus={() => setActive(item)}
            onMouseLeave={() => setActive(null)}
            className="focus-ring block w-full rounded-md text-left"
          >
            <div className="mb-1 flex justify-between gap-3 text-sm">
              <span className="text-slate-700">{item.label}</span>
              <span className="font-semibold text-slate-950">{item.value}</span>
            </div>
            <div className="h-3 overflow-hidden rounded-full bg-slate-100">
              <div className="h-full rounded-full bg-brand-500 transition-all" style={{ width: `${Math.max(4, (item.value / max) * 100)}%` }} />
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}

function TrendChart({ data }) {
  const width = 720;
  const height = 220;
  const padding = 34;
  const points = data || [];
  const maxScore = 5;
  const coordinates = points.map((item, index) => {
    const x = points.length === 1 ? width / 2 : padding + (index / (points.length - 1)) * (width - padding * 2);
    const y = height - padding - (item.satisfaction / maxScore) * (height - padding * 2);
    return { ...item, x, y };
  });
  const path = coordinates.map((point, index) => `${index === 0 ? "M" : "L"} ${point.x} ${point.y}`).join(" ");

  return (
    <div className="rounded-lg border border-slate-200 bg-white p-4 shadow-soft">
      <h3 className="mb-4 font-semibold text-slate-950">Tendencia de satisfacción por día</h3>
      {coordinates.length ? (
        <div className="overflow-x-auto">
          <svg viewBox={`0 0 ${width} ${height}`} className="min-w-[620px]">
            <line x1={padding} y1={height - padding} x2={width - padding} y2={height - padding} stroke="#cbd5e1" />
            <line x1={padding} y1={padding} x2={padding} y2={height - padding} stroke="#cbd5e1" />
            {[1, 2, 3, 4, 5].map((score) => {
              const y = height - padding - (score / maxScore) * (height - padding * 2);
              return (
                <g key={score}>
                  <line x1={padding} y1={y} x2={width - padding} y2={y} stroke="#eef2f7" />
                  <text x={8} y={y + 4} className="fill-slate-500 text-xs">{score}</text>
                </g>
              );
            })}
            <path d={path} fill="none" stroke="#15803d" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
            {coordinates.map((point) => (
              <g key={point.date}>
                <circle cx={point.x} cy={point.y} r="6" fill="#15803d" />
                <text x={point.x - 28} y={height - 8} className="fill-slate-500 text-[10px]">{point.date.slice(5)}</text>
                <title>{`${point.date}: ${point.satisfaction}/5, ${point.total} encuestas`}</title>
              </g>
            ))}
          </svg>
        </div>
      ) : (
        <p className="text-sm text-slate-500">Sin datos suficientes para tendencia.</p>
      )}
    </div>
  );
}

function RiskMatrix({ data }) {
  const styles = {
    critico: "border-red-200 bg-red-50 text-red-950",
    recuperacion: "border-amber-200 bg-amber-50 text-amber-950",
    estable: "border-slate-200 bg-slate-50 text-slate-950",
    promotor: "border-green-200 bg-green-50 text-green-950",
  };

  return (
    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
      {(data || []).map((item) => (
        <div key={item.key} className={`rounded-lg border p-4 ${styles[item.key] || styles.estable}`}>
          <p className="text-sm font-semibold">{item.label}</p>
          <p className="mt-2 text-3xl font-bold">{item.count}</p>
          <p className="text-sm">{item.percentage}% de la muestra</p>
          <p className="mt-3 text-sm leading-6">{item.recommendation}</p>
        </div>
      ))}
    </div>
  );
}

function DriverCard({ driver }) {
  return (
    <div className="rounded-lg border border-slate-200 bg-white p-4 shadow-soft">
      <div className="mb-3 flex items-start justify-between gap-3">
        <div>
          <h3 className="font-semibold text-slate-950">{driver.label}</h3>
          <p className="text-sm text-slate-500">Brecha estimada: {driver.spread} puntos</p>
        </div>
        <span className="rounded-full bg-brand-50 px-3 py-1 text-xs font-semibold text-brand-700">
          Mejor: {driver.best}
        </span>
      </div>
      <div className="space-y-2">
        {(driver.groups || []).map((group) => (
          <div key={group.label} className="rounded-md bg-slate-50 p-3">
            <div className="flex justify-between gap-3 text-sm">
              <span className="font-medium text-slate-800">{group.label}</span>
              <span className="text-slate-600">{group.count} casos</span>
            </div>
            <div className="mt-2 flex items-center justify-between gap-3 text-sm">
              <span>Promedio: <strong>{group.avgSatisfaction}/5</strong></span>
              <span>Riesgo: <strong>{group.negativeRate}%</strong></span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function AnalisisPage() {
  const [payload, setPayload] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [email, setEmail] = useState("");
  const [sendingEmail, setSendingEmail] = useState(false);
  const [emailStatus, setEmailStatus] = useState("");
  const [activeTab, setActiveTab] = useState("resumen");

  useEffect(() => {
    fetch("/api/analysis")
      .then((response) => {
        if (!response.ok) throw new Error("No se pudo generar el análisis.");
        return response.json();
      })
      .then((data) => {
        setPayload(data);
        setError("");
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  const advanced = payload?.advancedAnalytics;
  const analysis = payload?.analysis;
  const metrics = payload?.metrics;

  const healthScore = useMemo(() => {
    if (!metrics || !advanced) return 0;
    return Math.round(
      metrics.averageSatisfaction * 12 +
        metrics.positivePercentage * 0.2 +
        metrics.solvedPercentage * 0.2 -
        advanced.descriptiveStats.negativeRate * 0.15
    );
  }, [metrics, advanced]);

  async function downloadPdf() {
    if (!payload) return;
    const response = await fetch("/api/report/pdf", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ analysis: payload.analysis, metrics: payload.metrics, advancedAnalytics: payload.advancedAnalytics }),
    });
    if (!response.ok) {
      setEmailStatus("No se pudo generar el PDF.");
      return;
    }
    const blob = await response.blob();
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "reporte-analisis-ia.pdf";
    link.click();
    URL.revokeObjectURL(url);
  }

  async function sendEmail(event) {
    event.preventDefault();
    if (!payload) return;
    setSendingEmail(true);
    setEmailStatus("");
    const response = await fetch("/api/report/email", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ to: email, analysis: payload.analysis, metrics: payload.metrics, advancedAnalytics: payload.advancedAnalytics }),
    });
    const result = await response.json();
    setSendingEmail(false);
    if (!response.ok) {
      setEmailStatus(result.error || "No se pudo enviar el email.");
      return;
    }
    setEmailStatus("Reporte enviado correctamente.");
  }

  return (
    <main className="min-h-screen bg-slate-50">
      <Nav />
      <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="mb-6">
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-brand-600">Data science de calidad</p>
          <h1 className="mt-2 text-3xl font-bold text-slate-950">Análisis IA avanzado de servicio técnico</h1>
          <p className="mt-3 max-w-4xl text-slate-600">
            Reporte interactivo con lectura ejecutiva, estadística descriptiva, segmentación, riesgos, drivers de satisfacción,
            comentarios y recomendaciones priorizadas.
          </p>
          {payload ? (
            <div className="mt-4 flex flex-wrap gap-2 text-sm">
              <span className="rounded-full bg-brand-50 px-3 py-1 font-semibold text-brand-700">
                Motor: {payload.provider === "openai" ? "GPT real de OpenAI" : "respaldo local"}
              </span>
              <span className="rounded-full bg-slate-100 px-3 py-1 font-semibold text-slate-700">Modelo: {payload.model}</span>
            </div>
          ) : null}
        </div>

        {error ? <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-red-800">{error}</div> : null}
        {payload?.warning ? (
          <div className="mb-5 rounded-lg border border-amber-200 bg-amber-50 p-4 text-amber-900">
            <p>{payload.warning}</p>
            {payload.debug ? <p className="mt-2 text-sm">Detalle técnico: {payload.debug}</p> : null}
          </div>
        ) : null}
        {loading ? <Loading label="Analizando respuestas con métricas avanzadas..." /> : null}

        {!loading && payload ? (
          <div className="space-y-5">
            <div className="rounded-lg border border-slate-200 bg-white p-4 shadow-soft">
              <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
                <div>
                  <h2 className="font-bold text-slate-950">Reporte generado con IA</h2>
                  <p className="mt-1 text-sm text-slate-600">Descargue el informe en PDF o envíelo por email como adjunto.</p>
                </div>
                <button type="button" onClick={downloadPdf} className="focus-ring rounded-md bg-brand-600 px-4 py-2 font-semibold text-white hover:bg-brand-700">
                  Descargar PDF
                </button>
              </div>
              <form onSubmit={sendEmail} className="mt-4 flex flex-col gap-3 sm:flex-row">
                <input
                  type="email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder="destinatario@empresa.com"
                  className="focus-ring min-w-0 flex-1 rounded-md border border-slate-300 px-3 py-2"
                  required
                />
                <button
                  type="submit"
                  disabled={sendingEmail}
                  className="focus-ring rounded-md border border-brand-600 px-4 py-2 font-semibold text-brand-700 hover:bg-brand-50 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {sendingEmail ? "Enviando..." : "Enviar por email"}
                </button>
              </form>
              {emailStatus ? <p className="mt-3 text-sm font-medium text-slate-700">{emailStatus}</p> : null}
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
              <StatCard label="Health score" value={`${healthScore}/100`} detail="índice compuesto" />
              <StatCard label="Encuestas" value={metrics.total} />
              <StatCard label="Satisfacción" value={metrics.averageSatisfaction.toFixed(1)} detail="promedio sobre 5" />
              <StatCard label="Resueltas" value={`${Math.round(metrics.solvedPercentage)}%`} />
              <StatCard label="Riesgo" value={`${advanced.descriptiveStats.negativeRate}%`} detail="respuestas negativas" />
            </div>

            <div className="sticky top-0 z-10 -mx-4 border-y border-slate-200 bg-slate-50/95 px-4 py-3 backdrop-blur sm:mx-0 sm:rounded-lg sm:border">
              <div className="flex gap-2 overflow-x-auto">
                {tabs.map((tab) => (
                  <button
                    key={tab.key}
                    type="button"
                    onClick={() => setActiveTab(tab.key)}
                    className={`whitespace-nowrap rounded-md px-4 py-2 text-sm font-semibold ${
                      activeTab === tab.key ? "bg-brand-600 text-white" : "bg-white text-slate-700 hover:bg-slate-100"
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>

            {activeTab === "resumen" ? (
              <div className="space-y-5">
                <Section title="Diagnóstico data scientist" eyebrow="lectura integral">
                  <p className="text-lg leading-8 text-slate-800">{analysis.diagnosticoDataScience || analysis.resumenGeneral}</p>
                </Section>
                <div className="grid gap-5 lg:grid-cols-2">
                  <Section title="Insights estadísticos"><List items={analysis.insightsEstadisticos} /></Section>
                  <Section title="Conclusión ejecutiva"><p className="text-lg font-medium leading-8 text-slate-900">{analysis.conclusionEjecutiva}</p></Section>
                </div>
                <TrendChart data={advanced.trend} />
              </div>
            ) : null}

            {activeTab === "estadistica" ? (
              <div className="space-y-5">
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-6">
                  <StatCard label="Mediana" value={advanced.descriptiveStats.median} />
                  <StatCard label="Desvío" value={advanced.descriptiveStats.standardDeviation} />
                  <StatCard label="Mínimo" value={advanced.descriptiveStats.min} />
                  <StatCard label="Máximo" value={advanced.descriptiveStats.max} />
                  <StatCard label="Comentarios" value={`${advanced.descriptiveStats.commentCoverage}%`} />
                  <StatCard label="No resueltos" value={`${advanced.descriptiveStats.unresolvedRate}%`} />
                </div>
                <div className="grid gap-5 lg:grid-cols-2">
                  <MiniBarChart title="Distribución de satisfacción" data={advanced.distributions.satisfaction} />
                  <MiniBarChart title="Efectividad de solución" data={advanced.distributions.solution} />
                  <MiniBarChart title="Atención y profesionalismo" data={advanced.distributions.attention} />
                  <MiniBarChart title="Tiempo y puntualidad" data={advanced.distributions.punctuality} />
                </div>
              </div>
            ) : null}

            {activeTab === "drivers" ? (
              <div className="space-y-5">
                <Section title="Hipótesis operativas"><List items={analysis.hipotesisOperativas} /></Section>
                <div className="grid gap-5 xl:grid-cols-3">
                  {advanced.driverImpact.map((driver) => <DriverCard key={driver.key} driver={driver} />)}
                </div>
                <Section title="Segmentos por efectividad técnica">
                  <div className="grid gap-3 md:grid-cols-2">
                    {advanced.solutionSegments.map((segment) => (
                      <div key={segment.label} className="rounded-md bg-slate-50 p-3">
                        <p className="font-semibold text-slate-950">{segment.label}</p>
                        <p className="mt-1 text-sm">Casos: {segment.value} ({segment.percentage}%)</p>
                        <p className="text-sm">Satisfacción promedio: {segment.avgSatisfaction}/5</p>
                        <p className="text-sm">Riesgo negativo: {segment.negativeRate}%</p>
                      </div>
                    ))}
                  </div>
                </Section>
              </div>
            ) : null}

            {activeTab === "riesgo" ? (
              <div className="space-y-5">
                <RiskMatrix data={advanced.riskMatrix} />
                <div className="grid gap-5 lg:grid-cols-2">
                  <Section title="Alertas de riesgo"><List items={analysis.alertasRiesgo} /></Section>
                  <Section title="NPS adaptado a escala 1-5">
                    <div className="grid gap-3 sm:grid-cols-4">
                      <StatCard label="Score" value={advanced.npsLike.score} />
                      <StatCard label="Promotores" value={advanced.npsLike.promoters} />
                      <StatCard label="Pasivos" value={advanced.npsLike.passives} />
                      <StatCard label="Detractores" value={advanced.npsLike.detractors} />
                    </div>
                  </Section>
                </div>
              </div>
            ) : null}

            {activeTab === "comentarios" ? (
              <div className="space-y-5">
                <Section title="Análisis de comentarios"><p className="leading-8">{analysis.analisisComentarios}</p></Section>
                <MiniBarChart title="Señales detectadas en comentarios" data={advanced.keywordSignals} />
              </div>
            ) : null}

            {activeTab === "acciones" ? (
              <div className="space-y-5">
                <Section title="Oportunidades priorizadas"><List items={analysis.oportunidadesPriorizadas} /></Section>
                <div className="grid gap-5 lg:grid-cols-2">
                  <Section title="5 acciones concretas de mejora"><List items={analysis.accionesMejora} /></Section>
                  <Section title="5 acciones para sostener puntos fuertes"><List items={analysis.accionesSostener} /></Section>
                </div>
                <Section title="Recomendaciones por dimensión">
                  <div className="grid gap-3 md:grid-cols-2">
                    {Object.entries(analysis.recomendaciones).map(([key, value]) => (
                      <div key={key} className="rounded-md bg-slate-50 p-3">
                        <p className="font-semibold capitalize text-slate-950">
                          {key.replace("solucionTecnica", "solución técnica").replace("satisfaccionGeneral", "satisfacción general")}
                        </p>
                        <p className="mt-1 leading-6">{value}</p>
                      </div>
                    ))}
                  </div>
                </Section>
              </div>
            ) : null}
          </div>
        ) : null}
      </section>
    </main>
  );
}
