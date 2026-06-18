import fs from "node:fs";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";

const dbDir = path.join(process.cwd(), "data");
const dbPath = path.join(dbDir, "survey.db");

let db;

export function getDb() {
  if (!fs.existsSync(dbDir)) fs.mkdirSync(dbDir, { recursive: true });
  if (!db) {
    db = new DatabaseSync(dbPath);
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
    `);
  }
  return db;
}

export function createSurveyResponse(payload) {
  const database = getDb();
  const now = new Date().toISOString();
  const insert = database.prepare(`
    INSERT INTO survey_responses (
      survey_code,
      attention_professionalism,
      response_time_punctuality,
      solution_effectiveness,
      general_satisfaction,
      additional_comment,
      created_at
    )
    VALUES ('PENDING', ?, ?, ?, ?, ?, ?)
  `);

  const result = insert.run(
    payload.attention_professionalism,
    payload.response_time_punctuality,
    payload.solution_effectiveness,
    Number(payload.general_satisfaction),
    payload.additional_comment?.trim() || "",
    now
  );

  const id = Number(result.lastInsertRowid);
  const surveyCode = `ENC-${String(id).padStart(5, "0")}`;
  database.prepare("UPDATE survey_responses SET survey_code = ? WHERE id = ?").run(surveyCode, id);
  return getSurveyResponse(id);
}

export function getSurveyResponse(id) {
  return getDb()
    .prepare("SELECT * FROM survey_responses WHERE id = ?")
    .get(Number(id));
}

export function listSurveyResponses(filters = {}) {
  const clauses = [];
  const params = [];

  if (filters.id) {
    clauses.push("id = ?");
    params.push(Number(filters.id));
  }
  if (filters.from) {
    clauses.push("date(created_at) >= date(?)");
    params.push(filters.from);
  }
  if (filters.to) {
    clauses.push("date(created_at) <= date(?)");
    params.push(filters.to);
  }
  if (filters.satisfaction) {
    clauses.push("general_satisfaction = ?");
    params.push(Number(filters.satisfaction));
  }
  if (filters.effectiveness) {
    clauses.push("solution_effectiveness = ?");
    params.push(filters.effectiveness);
  }

  const where = clauses.length ? `WHERE ${clauses.join(" AND ")}` : "";
  return getDb()
    .prepare(`SELECT * FROM survey_responses ${where} ORDER BY datetime(created_at) DESC, id DESC`)
    .all(...params);
}

export function clearAndSeedSurveyResponses(rows) {
  const database = getDb();
  database.exec("DELETE FROM survey_responses; DELETE FROM sqlite_sequence WHERE name = 'survey_responses';");
  const insert = database.prepare(`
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
  for (const [index, row] of rows.entries()) {
    const id = index + 1;
    insert.run(
      `ENC-${String(id).padStart(5, "0")}`,
      row.attention_professionalism,
      row.response_time_punctuality,
      row.solution_effectiveness,
      row.general_satisfaction,
      row.additional_comment,
      row.created_at
    );
  }
}
