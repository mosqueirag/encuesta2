import { getChartData, isNegativeResponse, isPositiveResponse } from "./metrics";

function round(value, digits = 1) {
  return Number.isFinite(value) ? Number(value.toFixed(digits)) : 0;
}

function percentage(part, total) {
  return total ? round((part / total) * 100) : 0;
}

function median(values) {
  if (!values.length) return 0;
  const sorted = [...values].sort((a, b) => a - b);
  const middle = Math.floor(sorted.length / 2);
  return sorted.length % 2 ? sorted[middle] : round((sorted[middle - 1] + sorted[middle]) / 2, 1);
}

function standardDeviation(values) {
  if (values.length <= 1) return 0;
  const avg = values.reduce((sum, value) => sum + value, 0) / values.length;
  const variance = values.reduce((sum, value) => sum + (value - avg) ** 2, 0) / values.length;
  return round(Math.sqrt(variance), 2);
}

function countBy(rows, key, mapper = (value) => value) {
  const counts = new Map();
  rows.forEach((row) => {
    const value = mapper(row[key], row);
    counts.set(value, (counts.get(value) || 0) + 1);
  });
  return [...counts.entries()]
    .map(([label, value]) => ({ label, value, percentage: percentage(value, rows.length) }))
    .sort((a, b) => b.value - a.value);
}

function dayKey(value) {
  return new Date(value).toISOString().slice(0, 10);
}

function buildTrend(rows) {
  const groups = new Map();
  rows.forEach((row) => {
    const key = dayKey(row.created_at);
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(row);
  });
  return [...groups.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([date, items]) => ({
      date,
      total: items.length,
      satisfaction: round(items.reduce((sum, row) => sum + Number(row.general_satisfaction), 0) / items.length),
      negativeRate: percentage(items.filter(isNegativeResponse).length, items.length),
      solvedRate: percentage(
        items.filter((row) => row.solution_effectiveness === "Sí, quedó resuelto por completo").length,
        items.length
      ),
    }));
}

function segmentBySolution(rows) {
  return countBy(rows, "solution_effectiveness").map((segment) => {
    const items = rows.filter((row) => row.solution_effectiveness === segment.label);
    return {
      ...segment,
      avgSatisfaction: round(items.reduce((sum, row) => sum + Number(row.general_satisfaction), 0) / items.length),
      negativeRate: percentage(items.filter(isNegativeResponse).length, items.length),
    };
  });
}

function riskMatrix(rows) {
  const buckets = [
    {
      key: "critico",
      label: "Crítico",
      rows: rows.filter((row) => Number(row.general_satisfaction) <= 2 || row.solution_effectiveness === "El problema empeoró"),
      recommendation: "Contactar al cliente y revisar el caso técnico antes de 24 horas.",
    },
    {
      key: "recuperacion",
      label: "Recuperación",
      rows: rows.filter((row) => Number(row.general_satisfaction) === 3 || row.solution_effectiveness === "No se resolvió"),
      recommendation: "Planificar segunda intervención o seguimiento de calidad.",
    },
    {
      key: "estable",
      label: "Estable",
      rows: rows.filter((row) => Number(row.general_satisfaction) === 4 && !isNegativeResponse(row)),
      recommendation: "Mantener estándar y buscar oportunidades de excelencia.",
    },
    {
      key: "promotor",
      label: "Promotor",
      rows: rows.filter((row) => Number(row.general_satisfaction) === 5 && isPositiveResponse(row)),
      recommendation: "Usar buenas prácticas como referencia para el equipo.",
    },
  ];

  return buckets.map((bucket) => ({
    key: bucket.key,
    label: bucket.label,
    count: bucket.rows.length,
    percentage: percentage(bucket.rows.length, rows.length),
    recommendation: bucket.recommendation,
  }));
}

function npsLike(rows) {
  const promoters = rows.filter((row) => Number(row.general_satisfaction) === 5).length;
  const passives = rows.filter((row) => Number(row.general_satisfaction) === 4).length;
  const detractors = rows.filter((row) => Number(row.general_satisfaction) <= 3).length;
  return {
    promoters,
    passives,
    detractors,
    score: round(percentage(promoters, rows.length) - percentage(detractors, rows.length)),
  };
}

function driverImpact(rows) {
  const factors = [
    { key: "attention_professionalism", label: "Atención y profesionalismo" },
    { key: "response_time_punctuality", label: "Tiempo y puntualidad" },
    { key: "solution_effectiveness", label: "Efectividad técnica" },
  ];

  return factors.map((factor) => {
    const groups = countBy(rows, factor.key).map((group) => {
      const items = rows.filter((row) => row[factor.key] === group.label);
      return {
        label: group.label,
        count: group.value,
        avgSatisfaction: round(items.reduce((sum, row) => sum + Number(row.general_satisfaction), 0) / items.length),
        negativeRate: percentage(items.filter(isNegativeResponse).length, items.length),
      };
    });
    const ordered = [...groups].sort((a, b) => b.avgSatisfaction - a.avgSatisfaction);
    return {
      ...factor,
      groups,
      spread: ordered.length > 1 ? round(ordered[0].avgSatisfaction - ordered.at(-1).avgSatisfaction) : 0,
      best: ordered[0]?.label || "Sin datos",
      worst: ordered.at(-1)?.label || "Sin datos",
    };
  });
}

function keywordSignals(rows) {
  const comments = rows.map((row) => row.additional_comment || "").filter(Boolean);
  const dictionary = [
    { label: "puntualidad", pattern: /puntual|horario|tarde|demora|espera|tiempo/i },
    { label: "trato", pattern: /trato|amable|profesional|explic|claridad/i },
    { label: "resolución", pattern: /resol|problema|soluci|falla|repar/i },
    { label: "reincidencia", pattern: /sigue|continua|volvio|otra falla|pendiente/i },
    { label: "rapidez", pattern: /rapido|rápido|agil|ágil/i },
  ];
  return dictionary.map((item) => ({
    label: item.label,
    count: comments.filter((comment) => item.pattern.test(comment)).length,
    percentage: percentage(comments.filter((comment) => item.pattern.test(comment)).length, comments.length),
  }));
}

export function calculateAdvancedAnalytics(rows) {
  const scores = rows.map((row) => Number(row.general_satisfaction));
  const negativeRows = rows.filter(isNegativeResponse);
  const comments = rows.filter((row) => row.additional_comment?.trim());
  const solved = rows.filter((row) => row.solution_effectiveness === "Sí, quedó resuelto por completo");

  return {
    charts: getChartData(rows),
    descriptiveStats: {
      sampleSize: rows.length,
      mean: round(scores.reduce((sum, score) => sum + score, 0) / (scores.length || 1)),
      median: median(scores),
      standardDeviation: standardDeviation(scores),
      min: scores.length ? Math.min(...scores) : 0,
      max: scores.length ? Math.max(...scores) : 0,
      commentCoverage: percentage(comments.length, rows.length),
      unresolvedRate: percentage(rows.length - solved.length, rows.length),
      negativeRate: percentage(negativeRows.length, rows.length),
    },
    distributions: {
      satisfaction: countBy(rows, "general_satisfaction", (value) => String(value)).sort((a, b) => Number(a.label) - Number(b.label)),
      attention: countBy(rows, "attention_professionalism"),
      punctuality: countBy(rows, "response_time_punctuality"),
      solution: countBy(rows, "solution_effectiveness"),
    },
    trend: buildTrend(rows),
    solutionSegments: segmentBySolution(rows),
    riskMatrix: riskMatrix(rows),
    npsLike: npsLike(rows),
    driverImpact: driverImpact(rows),
    keywordSignals: keywordSignals(rows),
  };
}
