const fs = require("node:fs");
const path = require("node:path");
const { DatabaseSync } = require("node:sqlite");

const dbDir = path.join(process.cwd(), "data");
const dbPath = path.join(dbDir, "survey.db");

if (!fs.existsSync(dbDir)) fs.mkdirSync(dbDir, { recursive: true });

const db = new DatabaseSync(dbPath);

db.exec(`
  CREATE TABLE IF NOT EXISTS survey_responses (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    survey_code TEXT NOT NULL UNIQUE,
    attention_professionalism TEXT NOT NULL,
    response_time_punctuality TEXT NOT NULL,
    solution_effectiveness TEXT NOT NULL,
    general_satisfaction INTEGER NOT NULL,
    additional_comment TEXT,
    created_at TEXT NOT NULL DEFAULT (datetime('now', 'localtime'))
  );

  CREATE INDEX IF NOT EXISTS idx_survey_created_at ON survey_responses(created_at);
  CREATE INDEX IF NOT EXISTS idx_survey_satisfaction ON survey_responses(general_satisfaction);
  CREATE INDEX IF NOT EXISTS idx_survey_solution ON survey_responses(solution_effectiveness);

  DELETE FROM survey_responses;
  DELETE FROM sqlite_sequence WHERE name = 'survey_responses';
`);

const rows = [
  ["Excelente", "Muy satisfecho", "Sí, quedó resuelto por completo", 5, "Muy buena atención, explicó todo con claridad.", "2026-06-08T09:30:00.000Z"],
  ["Bueno", "Satisfecho", "Sí, quedó resuelto por completo", 4, "El técnico llegó dentro del horario y resolvió rápido.", "2026-06-08T14:15:00.000Z"],
  ["Regular", "Poco satisfecho", "Se resolvió parcialmente", 3, "Tuve que esperar más de lo acordado.", "2026-06-09T11:05:00.000Z"],
  ["Excelente", "Satisfecho", "Sí, quedó resuelto por completo", 5, "Servicio profesional y amable.", "2026-06-10T16:45:00.000Z"],
  ["Deficiente", "Nada satisfecho", "No se resolvió", 1, "No recibí una solución y faltó comunicación.", "2026-06-11T10:20:00.000Z"],
  ["Bueno", "Muy satisfecho", "Sí, quedó resuelto por completo", 5, "Excelente puntualidad.", "2026-06-11T13:40:00.000Z"],
  ["Bueno", "Satisfecho", "Se resolvió parcialmente", 4, "Quedó pendiente revisar una pieza.", "2026-06-12T08:55:00.000Z"],
  ["Regular", "Satisfecho", "No se resolvió", 2, "El trato fue correcto pero el problema continúa.", "2026-06-12T17:10:00.000Z"],
  ["Excelente", "Muy satisfecho", "Sí, quedó resuelto por completo", 5, "Muy recomendable.", "2026-06-13T12:00:00.000Z"],
  ["Bueno", "Poco satisfecho", "El problema empeoró", 2, "Después de la visita el equipo presentó otra falla.", "2026-06-14T15:25:00.000Z"],
  ["Excelente", "Satisfecho", "Sí, quedó resuelto por completo", 4, "", "2026-06-14T18:30:00.000Z"],
  ["Bueno", "Muy satisfecho", "Sí, quedó resuelto por completo", 5, "Atención clara y solución efectiva.", "2026-06-15T09:10:00.000Z"],
];

const insert = db.prepare(`
  INSERT INTO survey_responses (
    survey_code,
    attention_professionalism,
    response_time_punctuality,
    solution_effectiveness,
    general_satisfaction,
    additional_comment,
    created_at
  )
  VALUES (?, ?, ?, ?, ?, ?, ?)
`);

rows.forEach((row, index) => {
  insert.run(`ENC-${String(index + 1).padStart(5, "0")}`, ...row);
});

db.close();
console.log(`Base sembrada con ${rows.length} respuestas en ${dbPath}`);
