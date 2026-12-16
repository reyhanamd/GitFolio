import { mkdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import os from 'node:os';
import path from 'node:path';
import {
  AiReadmeOutput,
  DeveloperProfile,
  ReadmeCustomization,
  ReadmeCustomizationSchema,
} from './schemas';

interface SqliteStatement {
  run: (...params: unknown[]) => { changes?: number };
  get: (...params: unknown[]) => Record<string, unknown> | undefined;
  all: (...params: unknown[]) => Array<Record<string, unknown>>;
}

interface SqliteDatabase {
  exec: (sql: string) => void;
  prepare: (sql: string) => SqliteStatement;
}

const require = createRequire(import.meta.url);
const { DatabaseSync } = require('node:sqlite') as {
  DatabaseSync: new (path: string) => SqliteDatabase;
};

const globalDbKey = '__devprofile_sqlite_db__';

function getCandidateDbPaths(): string[] {
  const candidates: string[] = [];
  if (process.env.DEVPROFILE_DATA_DIR?.trim()) {
    candidates.push(path.join(process.env.DEVPROFILE_DATA_DIR.trim(), 'devprofile.sqlite'));
  }
  candidates.push(path.join(process.cwd(), '.data', 'devprofile.sqlite'));
  candidates.push(path.join(os.tmpdir(), 'gitfolio-data', 'devprofile.sqlite'));
  candidates.push(':memory:');
  return candidates;
}

function initSchema(db: SqliteDatabase, isMemory: boolean): void {
  if (!isMemory) {
    db.exec('PRAGMA journal_mode = WAL;');
  }
  db.exec(`
    CREATE TABLE IF NOT EXISTS analysis_snapshots (
      username TEXT PRIMARY KEY,
      profile_json TEXT NOT NULL,
      analyzed_at TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS readme_generations (
      id TEXT PRIMARY KEY,
      username TEXT NOT NULL,
      template_id TEXT NOT NULL,
      source_mode TEXT NOT NULL,
      model_id TEXT,
      customization_json TEXT NOT NULL,
      markdown TEXT NOT NULL,
      ai_output_json TEXT NOT NULL,
      created_at TEXT NOT NULL
    );
    CREATE INDEX IF NOT EXISTS idx_readme_generations_username_created
      ON readme_generations (username, created_at DESC);
  `);
}

function getDb(): SqliteDatabase {
  const g = globalThis as unknown as Record<string, SqliteDatabase | undefined>;
  if (g[globalDbKey]) return g[globalDbKey];

  let lastError: unknown;
  for (const candidate of getCandidateDbPaths()) {
    try {
      const isMemory = candidate === ':memory:';
      if (!isMemory) {
        mkdirSync(path.dirname(candidate), { recursive: true });
      }
      const db = new DatabaseSync(candidate);
      initSchema(db, isMemory);
      g[globalDbKey] = db;
      return db;
    } catch (err) {
      lastError = err;
    }
  }

  throw lastError instanceof Error ? lastError : new Error('Unable to initialize SQLite storage.');
}

export interface ReadmeGenerationRecord {
  id: string;
  username: string;
  template_id: string;
  source_mode: 'nvidia-ai' | 'evidence-draft';
  model_id: string | null;
  customization: ReadmeCustomization;
  markdown: string;
  ai_output: AiReadmeOutput;
  created_at: string;
}

export function saveAnalysisSnapshot(profile: DeveloperProfile): void {
  const db = getDb();
  const stmt = db.prepare(`
    INSERT INTO analysis_snapshots (username, profile_json, analyzed_at)
    VALUES (?, ?, ?)
    ON CONFLICT(username) DO UPDATE SET
      profile_json = excluded.profile_json,
      analyzed_at = excluded.analyzed_at
  `);
  stmt.run(profile.profile.login.toLowerCase(), JSON.stringify(profile), profile.collected_at);
}

export function getLatestAnalysisSnapshot(username: string): DeveloperProfile | null {
  const db = getDb();
  const stmt = db.prepare('SELECT profile_json FROM analysis_snapshots WHERE username = ? LIMIT 1');
  const row = stmt.get(username.toLowerCase()) as { profile_json: string } | undefined;
  if (!row) return null;
  try {
    return JSON.parse(row.profile_json) as DeveloperProfile;
  } catch {
    return null;
  }
}

export function saveReadmeGeneration(params: {
  username: string;
  customization: ReadmeCustomization;
  sourceMode: 'nvidia-ai' | 'evidence-draft';
  modelId: string | null;
  markdown: string;
  aiOutput: AiReadmeOutput;
}): ReadmeGenerationRecord {
  const db = getDb();
  const id = crypto.randomUUID();
  const createdAt = new Date().toISOString();

  const stmt = db.prepare(`
    INSERT INTO readme_generations (
      id, username, template_id, source_mode, model_id,
      customization_json, markdown, ai_output_json, created_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  stmt.run(
    id,
    params.username.toLowerCase(),
    params.customization.templateId,
    params.sourceMode,
    params.modelId,
    JSON.stringify(params.customization),
    params.markdown,
    JSON.stringify(params.aiOutput),
    createdAt
  );

  return {
    id,
    username: params.username.toLowerCase(),
    template_id: params.customization.templateId,
    source_mode: params.sourceMode,
    model_id: params.modelId,
    customization: params.customization,
    markdown: params.markdown,
    ai_output: params.aiOutput,
    created_at: createdAt,
  };
}

export function listReadmeGenerations(username?: string, limit = 20): ReadmeGenerationRecord[] {
  const db = getDb();
  const safeLimit = Math.max(1, Math.min(50, limit));

  const rows = (
    username
      ? db
          .prepare(
            `SELECT id, username, template_id, source_mode, model_id, customization_json, markdown, ai_output_json, created_at
             FROM readme_generations WHERE username = ? ORDER BY created_at DESC LIMIT ?`
          )
          .all(username.toLowerCase(), safeLimit)
      : db
          .prepare(
            `SELECT id, username, template_id, source_mode, model_id, customization_json, markdown, ai_output_json, created_at
             FROM readme_generations ORDER BY created_at DESC LIMIT ?`
          )
          .all(safeLimit)
  ) as Array<{
    id: string;
    username: string;
    template_id: string;
    source_mode: 'nvidia-ai' | 'evidence-draft';
    model_id: string | null;
    customization_json: string;
    markdown: string;
    ai_output_json: string;
    created_at: string;
  }>;

  const results: ReadmeGenerationRecord[] = [];
  for (const row of rows) {
    try {
      const rawCustomization = JSON.parse(row.customization_json);
      const parsedCustomization = ReadmeCustomizationSchema.safeParse(rawCustomization);
      results.push({
        id: row.id,
        username: row.username,
        template_id: row.template_id,
        source_mode: row.source_mode,
        model_id: row.model_id,
        customization: parsedCustomization.success
          ? parsedCustomization.data
          : ReadmeCustomizationSchema.parse({ templateId: row.template_id }),
        markdown: row.markdown,
        ai_output: JSON.parse(row.ai_output_json) as AiReadmeOutput,
        created_at: row.created_at,
      });
    } catch {
      // Skip malformed row safely
    }
  }
  return results;
}

export function deleteReadmeGeneration(id: string): boolean {
  const db = getDb();
  const result = db.prepare('DELETE FROM readme_generations WHERE id = ?').run(id);
  return Number(result.changes ?? 0) > 0;
}
