import { buildReportText } from "@/lib/reportFormatter";
import { createReportPdf } from "@/lib/pdfReport";

export const runtime = "nodejs";

export async function POST(request) {
  const { analysis, metrics, advancedAnalytics } = await request.json();
  if (!analysis || !metrics) {
    return Response.json({ error: "Faltan datos del reporte." }, { status: 400 });
  }

  const pdf = createReportPdf(buildReportText(analysis, metrics, advancedAnalytics));
  return new Response(pdf, {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": 'attachment; filename="reporte-analisis-ia.pdf"',
    },
  });
}
