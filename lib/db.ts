import { DatabaseSync } from "node:sqlite";
import { mkdirSync } from "node:fs";
import { join } from "node:path";

export function initDB(filename: string) {
  const db = new DatabaseSync(filename);
  db.exec(`
 PRAGMA busy_timeout = 5000;
 PRAGMA journal_mode = WAL;
 CREATE TABLE IF NOT EXISTS families(
   house INTEGER PRIMARY KEY CHECK(house BETWEEN 1 AND 27),
   name TEXT NOT NULL, address TEXT NOT NULL, phone TEXT NOT NULL, version TEXT NOT NULL
 );
 CREATE TABLE IF NOT EXISTS missions(
   house INTEGER PRIMARY KEY CHECK(house BETWEEN 1 AND 27),
   team TEXT NOT NULL, owner TEXT NOT NULL, lit INTEGER DEFAULT 0 NOT NULL CHECK(lit IN (0,1)), stamp INTEGER NOT NULL
 );
 CREATE TABLE IF NOT EXISTS admin(
   id INTEGER PRIMARY KEY CHECK(id=1), salt TEXT NOT NULL, pass TEXT NOT NULL,
   tries INTEGER NOT NULL DEFAULT 0, until INTEGER NOT NULL DEFAULT 0
 );
 CREATE TABLE IF NOT EXISTS sessions(token TEXT PRIMARY KEY, expiry INTEGER NOT NULL);
 CREATE TABLE IF NOT EXISTS cards(
   id TEXT PRIMARY KEY,
   sender TEXT NOT NULL,
   recipient TEXT NOT NULL,
   message TEXT NOT NULL,
   theme TEXT NOT NULL DEFAULT 'star',
   stamp INTEGER NOT NULL,
   pos_x INTEGER,
   pos_y INTEGER
 );
 `);
  try {
    db.exec("ALTER TABLE cards ADD COLUMN pos_x INTEGER;");
  } catch {}
  try {
    db.exec("ALTER TABLE cards ADD COLUMN pos_y INTEGER;");
  } catch {}
  return db;
}

let connection: DatabaseSync | undefined;
export function database() {
  if (!connection) {
    const dir = join(process.cwd(), "data");
    mkdirSync(dir, { recursive: true, mode: 0o700 });
    connection = initDB(join(dir, "maquehue.sqlite"));
  }
  return connection;
}
