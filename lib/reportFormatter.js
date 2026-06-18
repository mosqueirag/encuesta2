function optionalList(title, items = []) {
  return items.length ? ["", title, ...items.map((item) => `- ${item}`)] : [];
}

export function buildReportText(analysis, metrics, advancedAnalytics) {
  const stats = advancedAnalytics?.descriptiveStats;
  const nps = advancedAnalytics?.npsLike;
  const lines = [
    "Reporte avanzado de analisis de calidad del servicio tecnico",
    "",
    `Encuestas analizadas: ${metrics.total}`,
    `Satisfaccion promedio: ${Number(metrics.averageSatisfaction).toFixed(1)} sobre 5`,
    `Respuestas positivas: ${Math.round(metrics.positivePercentage)}%`,
    `Problemas resueltos: ${Math.round(metrics.solvedPercentage)}%`,
    ...(stats
      ? [
          `Mediana: ${stats.median}`,
          `Desvio estandar: ${stats.standardDeviation}`,
          `Tasa negativa: ${stats.negativeRate}%`,
          `Casos no resueltos: ${stats.unresolvedRate}%`,
          `Cobertura de comentarios: ${stats.commentCoverage}%`,
        ]
      : []),
    ...(nps ? [`NPS adaptado 1-5: ${nps.score}`] : []),
    "",
    "Diagnostico data scientist",
    analysis.diagnosticoDataScience || analysis.resumenGeneral,
    ...optionalList("Insights estadisticos", analysis.insightsEstadisticos),
    ...optionalList("Hipotesis operativas", analysis.hipotesisOperativas),
    ...optionalList("Alertas de riesgo", analysis.alertasRiesgo),
    "",
    "Fortalezas detectadas",
    ...analysis.fortalezas.map((item) => `- ${item}`),
    "",
    "Puntos debiles",
    ...analysis.puntosDebiles.map((item) => `- ${item}`),
    "",
    "Recomendaciones",
    `Atencion: ${analysis.recomendaciones.atencion}`,
    `Puntualidad: ${analysis.recomendaciones.puntualidad}`,
    `Solucion tecnica: ${analysis.recomendaciones.solucionTecnica}`,
    `Satisfaccion general: ${analysis.recomendaciones.satisfaccionGeneral}`,
    "",
    "Analisis de comentarios",
    analysis.analisisComentarios,
    ...(advancedAnalytics?.keywordSignals?.length
      ? [
          "",
          "Senales en comentarios",
          ...advancedAnalytics.keywordSignals.map((item) => `- ${item.label}: ${item.count} menciones (${item.percentage}%)`),
        ]
      : []),
    ...optionalList("Oportunidades priorizadas", analysis.oportunidadesPriorizadas),
    "",
    "5 acciones concretas de mejora",
    ...analysis.accionesMejora.map((item, index) => `${index + 1}. ${item}`),
    "",
    "5 acciones para sostener puntos fuertes",
    ...analysis.accionesSostener.map((item, index) => `${index + 1}. ${item}`),
    "",
    "Conclusion ejecutiva",
    analysis.conclusionEjecutiva,
  ];

  return lines.join("\n");
}
