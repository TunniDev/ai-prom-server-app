import "server-only";

import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import initSqlJs from "sql.js/dist/sql-asm.js";
import type { Database, ParamsObject, SqlJsStatic } from "sql.js";

const dataDir = path.join(process.cwd(), "data");
const databasePath = path.join(dataDir, "prompts.sqlite");

let sqlPromise: Promise<SqlJsStatic> | undefined;
let writeQueue = Promise.resolve();

export type PromptRecord = {
  id: number;
  title: string;
  content: string;
  category: string;
  createdAt: string;
  updatedAt: string;
};

export type PromptFilters = {
  search?: string;
  category?: string;
};

async function getSql() {
  sqlPromise ??= initSqlJs();

  return sqlPromise;
}

async function openDatabase() {
  const SQL = await getSql();

  if (!existsSync(dataDir)) {
    mkdirSync(dataDir, { recursive: true });
  }

  const fileBuffer = existsSync(databasePath)
    ? new Uint8Array(readFileSync(databasePath))
    : undefined;
  const db = fileBuffer ? new SQL.Database(fileBuffer) : new SQL.Database();

  db.run(`
    CREATE TABLE IF NOT EXISTS prompts (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      content TEXT NOT NULL,
      category TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
      updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );

    CREATE INDEX IF NOT EXISTS idx_prompts_category ON prompts(category);
    CREATE INDEX IF NOT EXISTS idx_prompts_updated_at ON prompts(updated_at);
  `);

  return db;
}

async function withDatabase<T>(callback: (db: Database) => T, shouldSave = false) {
  const db = await openDatabase();

  try {
    const result = callback(db);

    if (shouldSave) {
      writeFileSync(databasePath, Buffer.from(db.export()));
    }

    return result;
  } finally {
    db.close();
  }
}

async function withWriteLock<T>(callback: (db: Database) => T) {
  const run = () => withDatabase(callback, true);
  const result = writeQueue.then(run, run);
  writeQueue = result.then(
    () => undefined,
    () => undefined,
  );

  return result;
}

function normalizeSearch(value = "") {
  return value.trim();
}

function rowToPrompt(row: ParamsObject): PromptRecord {
  return {
    id: Number(row.id),
    title: String(row.title),
    content: String(row.content),
    category: String(row.category),
    createdAt: String(row.created_at),
    updatedAt: String(row.updated_at),
  };
}

export async function getPrompts(filters: PromptFilters = {}) {
  const search = normalizeSearch(filters.search);
  const category = normalizeSearch(filters.category);
  const likeSearch = `%${search}%`;

  return withDatabase((db) => {
    const statement = db.prepare(
      `
        SELECT id, title, content, category, created_at, updated_at
        FROM prompts
        WHERE (:search = ''
          OR title LIKE :likeSearch
          OR content LIKE :likeSearch
          OR category LIKE :likeSearch)
          AND (:category = '' OR category = :category)
        ORDER BY updated_at DESC, id DESC
      `,
    );

    try {
      statement.bind({
        ":search": search,
        ":likeSearch": likeSearch,
        ":category": category,
      });

      const prompts: PromptRecord[] = [];

      while (statement.step()) {
        prompts.push(rowToPrompt(statement.getAsObject()));
      }

      return prompts;
    } finally {
      statement.free();
    }
  });
}

export async function getCategories() {
  return withDatabase((db) => {
    const statement = db.prepare(
      `
        SELECT DISTINCT category
        FROM prompts
        ORDER BY category COLLATE NOCASE ASC
      `,
    );

    try {
      const categories: string[] = [];

      while (statement.step()) {
        const row = statement.getAsObject();
        categories.push(String(row.category));
      }

      return categories;
    } finally {
      statement.free();
    }
  });
}

export async function getPromptById(id: number) {
  if (!Number.isInteger(id) || id < 1) {
    return null;
  }

  return withDatabase((db) => {
    const statement = db.prepare(
      `
        SELECT id, title, content, category, created_at, updated_at
        FROM prompts
        WHERE id = :id
      `,
    );

    try {
      statement.bind({ ":id": id });

      if (!statement.step()) {
        return null;
      }

      return rowToPrompt(statement.getAsObject());
    } finally {
      statement.free();
    }
  });
}

export async function createPrompt(input: {
  title: string;
  content: string;
  category: string;
}) {
  return withWriteLock((db) => {
    db.run(
      `
        INSERT INTO prompts (title, content, category, created_at, updated_at)
        VALUES (:title, :content, :category, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)
      `,
      {
        ":title": input.title,
        ":content": input.content,
        ":category": input.category,
      },
    );
  });
}

export async function updatePrompt(input: {
  id: number;
  title: string;
  content: string;
  category: string;
}) {
  return withWriteLock((db) => {
    db.run(
      `
        UPDATE prompts
        SET title = :title,
          content = :content,
          category = :category,
          updated_at = CURRENT_TIMESTAMP
        WHERE id = :id
      `,
      {
        ":id": input.id,
        ":title": input.title,
        ":content": input.content,
        ":category": input.category,
      },
    );
  });
}

export async function deletePrompt(id: number) {
  return withWriteLock((db) => {
    db.run("DELETE FROM prompts WHERE id = :id", {
      ":id": id,
    });
  });
}
