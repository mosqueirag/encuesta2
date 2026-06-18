import { calculateMetrics } from "./metrics";

function pct(value) {
  return `${Math.round(value)}%`;
}

function mostCommon(rows, key) {
  const counts = new Map();
  rows.forEach((row) => counts.set(row[key], (counts.get(row[key]) || 0) + 1));
  return [...counts.entries()].sort((a, b) => b[1] - a[1])[0]?.[0] || "Sin datos";
}

function commentThemes(rows) {
  const comments = rows.map((row) => row.additional_comment?.trim()).filter(Boolean);
  const text = comments.join(" ").toLowerCase();
  const themes = [];
  if (/rapido|rápido|puntual|tiempo|demora|tarde|espera/.test(text)) themes.push("tiempos de respuesta y puntualidad");
  if (/amable|trato|explic|claridad|profesional/.test(text)) themes.push("trato, claridad y profesionalismo");
  if (/resuelto|solucion|solución|problema|repar/.test(text)) themes.push("efectividad de la solucion tecnica");
  if (/malo|deficiente|queja|peor|no/.test(text)) themes.push("experiencias negativas que requieren seguimiento");
  return { comments, themes };
}

export function createFallbackAnalysis(rows) {
  const metrics = calculateMetrics(rows);
  const { comments, themes } = commentThemes(rows);
  const satisfaction = metrics.averageSatisfaction.toFixed(1);
  const mainAttention = mostCommon(rows, "attention_professionalism");
  const mainTime = mostCommon(rows, "response_time_punctuality");
  const mainSolution = mostCommon(rows, "solution_effectiveness");
  const commentCoverage = metrics.total ? (metrics.commentsCount / metrics.total) * 100 : 0;

  return {
    resumenGeneral:
      rows.length === 0
        ? "Todavia no hay encuestas cargadas. El analisis se actualizara automaticamente cuando ingresen respuestas."
        : `Se analizaron ${rows.length} encuestas. La satisfaccion promedio es ${satisfaction}/5, con ${pct(metrics.positivePercentage)} de respuestas positivas y ${pct(metrics.solvedPercentage)} de problemas resueltos en la primera intervencion.`,
    fortalezas: [
      `La categoria mas frecuente en atencion y profesionalismo es "${mainAttention}".`,
      `La percepcion predominante sobre puntualidad es "${mainTime}".`,
      `El resultado tecnico mas repetido es "${mainSolution}".`,
      metrics.commentsCount > 0
        ? `Hay ${metrics.commentsCount} comentarios que aportan contexto cualitativo para entender la experiencia.`
        : "La estructura de la encuesta permite medir calidad aunque todavia falten comentarios abiertos.",
    ],
    puntosDebiles: [
      `${metrics.negativeCount} respuestas presentan senales negativas o criticas.`,
      metrics.solvedPercentage < 80
        ? "La resolucion en primera intervencion esta por debajo del umbral recomendado del 80%."
        : "Aunque la resolucion es buena, conviene controlar reincidencias y casos parcialmente resueltos.",
      metrics.averageSatisfaction < 4
        ? "La satisfaccion promedio indica margen de mejora en la experiencia general."
        : "La satisfaccion general es favorable, pero los casos de baja puntuacion deben revisarse individualmente.",
    ],
    recomendaciones: {
      atencion: "Reforzar guias de comunicacion clara, confirmacion de entendimiento y cierre amable de cada visita.",
      puntualidad: "Usar ventanas horarias realistas, avisos preventivos ante demoras y seguimiento del cumplimiento por tecnico.",
      solucionTecnica: "Registrar causa raiz, repuestos usados y validacion final con el cliente antes de cerrar el caso.",
      satisfaccionGeneral: "Contactar respuestas de 1 a 3 puntos para recuperacion de servicio y aprendizaje operativo.",
    },
    analisisComentarios:
      comments.length === 0
        ? "No hay comentarios adicionales para analizar. Conviene incentivar al cliente a dejar contexto breve."
        : `Se detectaron ${comments.length} comentarios. Los temas principales son: ${themes.length ? themes.join(", ") : "experiencias generales sin patron textual dominante"}.`,
    accionesMejora: [
      "Crear un protocolo de llamada o mensaje previo confirmando horario y alcance del trabajo.",
      "Implementar revision diaria de casos con satisfaccion 1, 2 o 3.",
      "Medir resolucion en primera visita por tecnico y por tipo de problema.",
      "Agregar checklist de cierre con prueba funcional frente al cliente.",
      "Capacitar al equipo en explicacion simple del diagnostico y proximos pasos.",
    ],
    accionesSostener: [
      "Reconocer a los tecnicos con mejores valoraciones de atencion.",
      "Documentar practicas de casos exitosos y convertirlas en estandar.",
      "Mantener seguimiento semanal de indicadores principales.",
      "Usar comentarios positivos como ejemplos en reuniones de calidad.",
      "Preservar la encuesta breve para sostener una alta tasa de respuesta.",
    ],
    conclusionEjecutiva:
      rows.length === 0
        ? "El sistema esta listo para operar; el valor ejecutivo aparecera al acumular respuestas reales."
        : "El servicio muestra una base medible de desempeno. La prioridad es elevar consistencia en puntualidad y resolucion tecnica, sosteniendo las buenas practicas de atencion que ya aparecen en las respuestas.",
    diagnosticoDataScience:
      rows.length === 0
        ? "Sin muestra disponible para diagnostico estadistico."
        : `Lectura exploratoria: promedio ${satisfaction}/5, ${pct(metrics.positivePercentage)} de respuestas positivas, ${pct(metrics.solvedPercentage)} de resolucion completa, ${metrics.negativeCount} casos con riesgo y ${pct(commentCoverage)} de cobertura de comentarios.`,
    insightsEstadisticos: [
      `La satisfaccion promedio es ${satisfaction}/5; debe leerse junto con dispersion, mediana y casos extremos.`,
      `El ${pct(metrics.solvedPercentage)} de los casos quedo resuelto por completo; el resto representa friccion tecnica o necesidad de seguimiento.`,
      `Las respuestas negativas suman ${metrics.negativeCount}; este segmento debe auditarse caso por caso.`,
      `La cobertura de comentarios es ${pct(commentCoverage)} y permite analizar causas cualitativas.`,
      `El resultado mas frecuente en solucion es "${mainSolution}", un driver central de la experiencia.`,
    ],
    hipotesisOperativas: [
      "Cuando la solucion no se completa en la primera visita, la satisfaccion general tiende a deteriorarse.",
      "La puntualidad funciona como factor higienico: las demoras reducen la percepcion incluso cuando el trato es correcto.",
      "La claridad del tecnico puede amortiguar experiencias tecnicas parcialmente resueltas.",
      "Los comentarios abiertos concentran senales tempranas de reincidencia y oportunidades de recuperacion.",
    ],
    alertasRiesgo: [
      "Casos con satisfaccion 1 o 2 requieren contacto de recuperacion.",
      "Casos marcados como no resueltos o empeorados deben revisarse tecnicamente.",
      "Una baja cobertura de comentarios limita la explicacion causal de los indicadores.",
    ],
    oportunidadesPriorizadas: [
      "Instalar seguimiento obligatorio para casos no resueltos.",
      "Medir resolucion en primera visita como KPI principal del area tecnica.",
      "Separar demoras por agenda, repuestos, tecnico y cliente para identificar causa raiz.",
      "Crear playbook de comunicacion para explicar diagnostico, alcance y cierre.",
      "Usar casos con satisfaccion 5 como referencia de buenas practicas.",
    ],
  };
}
