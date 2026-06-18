import { listSurveyResponses } from "@/lib/db";
import { calculateMetrics } from "@/lib/metrics";
import { createFallbackAnalysis } from "@/lib/analysisFallback";
import { calculateAdvancedAnalytics } from "@/lib/advancedAnalytics";

export const runtime = "nodejs";

const analysisSchema = {
  type: "object",
  additionalProperties: false,
  required: [
    "resumenGeneral",
    "fortalezas",
    "puntosDebiles",
    "recomendaciones",
    "analisisComentarios",
    "accionesMejora",
    "accionesSostener",
    "conclusionEjecutiva",
    "diagnosticoDataScience",
    "insightsEstadisticos",
    "hipotesisOperativas",
    "alertasRiesgo",
    "oportunidadesPriorizadas",
  ],
  properties: {
    resumenGeneral: { type: "string" },
    fortalezas: { type: "array", minItems: 3, items: { type: "string" } },
    puntosDebiles: { type: "array", minItems: 3, items: { type: "string" } },
    recomendaciones: {
      type: "object",
      additionalProperties: false,
      required: ["atencion", "puntualidad", "solucionTecnica", "satisfaccionGeneral"],
      properties: {
        atencion: { type: "string" },
        puntualidad: { type: "string" },
        solucionTecnica: { type: "string" },
        satisfaccionGeneral: { type: "string" },
      },
    },
    analisisComentarios: { type: "string" },
    accionesMejora: { type: "array", minItems: 5, maxItems: 5, items: { type: "string" } },
    accionesSostener: { type: "array", minItems: 5, maxItems: 5, items: { type: "string" } },
    conclusionEjecutiva: { type: "string" },
    diagnosticoDataScience: { type: "string" },
    insightsEstadisticos: { type: "array", minItems: 5, items: { type: "string" } },
    hipotesisOperativas: { type: "array", minItems: 4, items: { type: "string" } },
    alertasRiesgo: { type: "array", minItems: 3, items: { type: "string" } },
    oportunidadesPriorizadas: { type: "array", minItems: 5, items: { type: "string" } },
  },
};

function extractOutputText(responsePayload) {
  if (responsePayload.output_text) return responsePayload.output_text;
  const output = responsePayload.output || [];
  for (const item of output) {
    for (const content of item.content || []) {
      if (content.type === "output_text" && content.text) return content.text;
    }
  }
  return "";
}

function safeErrorMessage(error) {
  const message = error instanceof Error ? error.message : String(error);
  return message.replace(/sk-[A-Za-z0-9_-]+/g, "sk-***");
}

async function createGptAnalysis(rows, metrics, advancedAnalytics) {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) return null;

  const model = process.env.OPENAI_MODEL || "gpt-5.4-mini";
  const response = await fetch("https://api.openai.com/v1/responses", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model,
      input: [
        {
          role: "developer",
          content:
            "Sos un data scientist senior y asesor de calidad para un servicio tecnico. Analiza encuestas en espanol claro, con tono ejecutivo, profundo y accionable. Usa estadistica descriptiva, segmentacion, riesgo, drivers de satisfaccion e hipotesis operativas. No inventes datos: basa todo en metricas y respuestas recibidas.",
        },
        {
          role: "user",
          content: JSON.stringify({
            objetivo:
              "Generar un analisis profundo tipo data scientist con resumen ejecutivo, lectura estadistica, insights, drivers, riesgos, hipotesis, recomendaciones, 5 acciones de mejora, 5 acciones para sostener fortalezas y conclusion ejecutiva.",
            metricas: metrics,
            analiticaAvanzada: advancedAnalytics,
            respuestas: rows,
          }),
        },
      ],
      text: {
        format: {
          type: "json_schema",
          name: "quality_service_analysis",
          strict: true,
          schema: analysisSchema,
        },
      },
      reasoning: { effort: "low" },
    }),
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`OpenAI API ${response.status}: ${errorText}`);
  }

  const payload = await response.json();
  const text = extractOutputText(payload);
  return {
    analysis: JSON.parse(text),
    provider: "openai",
    model,
  };
}

export async function GET() {
  const rows = listSurveyResponses();
  const metrics = calculateMetrics(rows);
  const advancedAnalytics = calculateAdvancedAnalytics(rows);

  try {
    const gptResult = await createGptAnalysis(rows, metrics, advancedAnalytics);
    if (gptResult) return Response.json({ ...gptResult, metrics, advancedAnalytics });
  } catch (error) {
    console.error("No se pudo generar análisis GPT:", error);
    return Response.json({
      analysis: createFallbackAnalysis(rows),
      metrics,
      advancedAnalytics,
      provider: "fallback",
      model: process.env.OPENAI_MODEL || "gpt-5.4-mini",
      warning: "No se pudo conectar con OpenAI. Se mostró el análisis local de respaldo.",
      debug: safeErrorMessage(error),
    });
  }

  return Response.json({
    analysis: createFallbackAnalysis(rows),
    metrics,
    advancedAnalytics,
    provider: "fallback",
    model: process.env.OPENAI_MODEL || "gpt-5.4-mini",
    warning: "Falta configurar OPENAI_API_KEY. Se mostró el análisis local de respaldo.",
  });
}
