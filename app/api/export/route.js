import { listSurveyResponses } from "@/lib/db";

export const runtime = "nodejs";

const headers = [
  "ID",
  "Codigo",
  "Fecha",
  "Hora",
  "Atencion y Profesionalismo",
  "Tiempo de Respuesta y Puntualidad",
  "Efectividad de la Solucion",
  "Satisfaccion General",
  "Comentario adicional",
];

function getFilters(searchParams) {
  return {
    id: searchParams.get("id") || "",
    from: searchParams.get("from") || "",
    to: searchParams.get("to") || "",
    satisfaction: searchParams.get("satisfaction") || "",
    effectiveness: searchParams.get("effectiveness") || "",
  };
}

function formatRow(row) {
  const date = new Date(row.created_at);
  return [
    row.id,
    row.survey_code,
    date.toLocaleDateString("es-AR"),
    date.toLocaleTimeString("es-AR", { hour: "2-digit", minute: "2-digit" }),
    row.attention_professionalism,
    row.response_time_punctuality,
    row.solution_effectiveness,
    row.general_satisfaction,
    row.additional_comment || "",
  ];
}

function csvEscape(value) {
  const text = String(value ?? "");
  return /[",\n;]/.test(text) ? `"${text.replaceAll('"', '""')}"` : text;
}

function xmlEscape(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const format = searchParams.get("format") || "csv";
  const rows = listSurveyResponses(getFilters(searchParams)).map(formatRow);

  if (format === "xls") {
    const body = `<?xml version="1.0"?>
<?mso-application progid="Excel.Sheet"?>
<Workbook xmlns="urn:schemas-microsoft-com:office:spreadsheet"
 xmlns:ss="urn:schemas-microsoft-com:office:spreadsheet">
 <Worksheet ss:Name="Encuestas">
  <Table>
   <Row>${headers.map((header) => `<Cell><Data ss:Type="String">${xmlEscape(header)}</Data></Cell>`).join("")}</Row>
   ${rows
     .map((row) => `<Row>${row.map((cell) => `<Cell><Data ss:Type="String">${xmlEscape(cell)}</Data></Cell>`).join("")}</Row>`)
     .join("")}
  </Table>
 </Worksheet>
</Workbook>`;
    return new Response(body, {
      headers: {
        "Content-Type": "application/vnd.ms-excel; charset=utf-8",
        "Content-Disposition": 'attachment; filename="encuestas-servicio-tecnico.xls"',
      },
    });
  }

  const csv = [headers, ...rows].map((row) => row.map(csvEscape).join(";")).join("\n");
  return new Response(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": 'attachment; filename="encuestas-servicio-tecnico.csv"',
    },
  });
}
