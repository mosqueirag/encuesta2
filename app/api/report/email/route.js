import { buildReportText } from "@/lib/reportFormatter";
import { createReportPdf } from "@/lib/pdfReport";
import { sendReportEmail } from "@/lib/smtpMailer";

export const runtime = "nodejs";

export async function POST(request) {
  const { to, analysis, metrics, advancedAnalytics } = await request.json();
  if (!to || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(to)) {
    return Response.json({ error: "Ingrese un email válido." }, { status: 400 });
  }
  if (!analysis || !metrics) {
    return Response.json({ error: "Faltan datos del reporte." }, { status: 400 });
  }

  const reportText = buildReportText(analysis, metrics, advancedAnalytics);
  const pdf = createReportPdf(reportText);
  try {
    await sendReportEmail({
      to,
      subject: "Reporte de análisis IA - Calidad de servicio técnico",
      body: "Adjuntamos el reporte generado con IA sobre las encuestas de calidad del servicio técnico.",
      attachment: pdf,
    });
    return Response.json({ ok: true });
  } catch (error) {
    return Response.json(
      { error: error instanceof Error ? error.message : "No se pudo enviar el email." },
      { status: 500 }
    );
  }
}
