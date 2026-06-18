import { NextResponse } from "next/server";
import { createSurveyResponse, listSurveyResponses } from "@/lib/db";
import { calculateMetrics, getChartData } from "@/lib/metrics";
import { QUESTIONS } from "@/lib/surveyOptions";

export const runtime = "nodejs";

function validatePayload(payload) {
  const errors = {};
  for (const question of QUESTIONS) {
    const value = String(payload[question.key] ?? "").trim();
    if (!value) errors[question.key] = "Este campo es obligatorio.";
    if (value && !question.options.includes(value)) errors[question.key] = "Seleccione una opción válida.";
  }
  return errors;
}

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const filters = {
    id: searchParams.get("id") || "",
    from: searchParams.get("from") || "",
    to: searchParams.get("to") || "",
    satisfaction: searchParams.get("satisfaction") || "",
    effectiveness: searchParams.get("effectiveness") || "",
  };
  const rows = listSurveyResponses(filters);

  return NextResponse.json({
    responses: rows,
    metrics: calculateMetrics(rows),
    charts: getChartData(rows),
  });
}

export async function POST(request) {
  const payload = await request.json();
  const errors = validatePayload(payload);
  if (Object.keys(errors).length) {
    return NextResponse.json({ errors }, { status: 400 });
  }

  const response = createSurveyResponse(payload);
  return NextResponse.json({ response }, { status: 201 });
}
